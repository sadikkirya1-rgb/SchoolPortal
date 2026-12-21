const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { FieldPath, FieldValue, getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { createHash, randomBytes } = require('node:crypto');
const { HttpsError, onCall } = require('firebase-functions/v2/https');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { GoogleAuth } = require('google-auth-library');

initializeApp();

const db = getFirestore();
const auth = getAuth();
const messaging = getMessaging();
const backupAuth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const privilegedRoles = new Set(['schoolAdmin', 'superAdmin', 'director', 'headTeacher']);
const linkedRecordCollections = new Set([
    'students', 'attendance', 'assessments', 'reportCards', 'examResults', 'fees',
    'feeInvoices', 'healthRecords', 'libraryLoans', 'disciplineCases',
    'certificates', 'idCards', 'transcripts', 'unebExams'
]);
let publicStatsCache = null;
let publicStatsCacheTime = 0;
const roleAliases = {
    deputyheadteacher: 'deputyHeadTeacher',
    bursar: 'bursar',
    teacher: 'teacher',
    librarian: 'librarian',
    hrofficer: 'hrOfficer',
    storemanager: 'storeManager',
    parent: 'parent',
    student: 'student',
    schooladmin: 'schoolAdmin',
    superadmin: 'superAdmin',
    director: 'director',
    headteacher: 'headTeacher'
};
const rolePermissions = {
    deputyHeadTeacher: ['students', 'parents', 'staff', 'teachers', 'classes', 'subjects', 'attendance', 'assessments', 'reportCards', 'examResults', 'timetables', 'notices', 'announcements', 'smsMessages', 'notifications', 'studyMaterials', 'quizzes', 'libraryBooks', 'libraryLoans', 'disciplineCases', 'clubs', 'healthRecords', 'transportRoutes', 'curriculum', 'streams', 'lessonPlans', 'schemesOfWork', 'admissions', 'applications', 'interviews', 'admissionLetters', 'waitingList', 'studentTransfers', 'enquiries', 'visitors', 'visitorLogs', 'appointments', 'incomingMail', 'followUps', 'dispatches', 'callLogs', 'purchaseRequests', 'purchaseOrders', 'purchaseComparisons', 'calendarEvents'],
    bursar: ['students', 'parents', 'fees', 'feeInvoices', 'expenses', 'notices', 'payroll', 'paySlips', 'statutoryReturns', 'payrollReports', 'purchaseRequests', 'purchaseComparisons', 'quotations', 'purchaseOrders', 'goodsReceipts', 'supplierInvoices', 'suppliers'],
    teacher: ['students', 'classes', 'subjects', 'attendance', 'assessments', 'reportCards', 'examResults', 'timetables', 'notices', 'announcements', 'studyMaterials', 'quizzes', 'libraryBooks', 'libraryLoans', 'disciplineCases', 'clubs', 'curriculum', 'lessonPlans', 'schemesOfWork', 'sportsActivities'],
    librarian: ['students', 'classes', 'libraryBooks', 'libraryLoans', 'notices'],
    hrOfficer: ['staff', 'staffDirectory', 'teachers', 'staffAttendance', 'leaveRequests', 'recruitment', 'notices'],
    storeManager: ['inventory', 'assets', 'suppliers', 'purchaseOrders', 'purchaseRequests', 'purchaseComparisons', 'quotations', 'goodsReceipts', 'supplierInvoices', 'maintenanceWorkOrders', 'notices'],
    parent: ['students', 'attendance', 'assessments', 'reportCards', 'examResults', 'fees', 'notices'],
    student: ['students', 'attendance', 'assessments', 'reportCards', 'examResults', 'timetables', 'notices', 'studyMaterials', 'quizzes', 'libraryLoans']
};
const editableCollections = {
    deputyHeadTeacher: ['attendance', 'assessments', 'reportCards', 'examResults', 'disciplineCases', 'clubs', 'healthRecords', 'transportRoutes', 'admissions', 'applications', 'interviews', 'admissionLetters', 'waitingList', 'studentTransfers', 'enquiries', 'visitors', 'visitorLogs', 'appointments', 'incomingMail', 'followUps', 'dispatches', 'callLogs', 'purchaseRequests', 'purchaseOrders', 'purchaseComparisons', 'calendarEvents'],
    bursar: ['fees', 'feeInvoices', 'expenses', 'payroll', 'paySlips', 'statutoryReturns', 'payrollReports', 'purchaseRequests', 'purchaseComparisons', 'quotations', 'purchaseOrders', 'goodsReceipts', 'supplierInvoices'],
    teacher: ['attendance', 'assessments', 'reportCards', 'examResults', 'studyMaterials', 'quizzes', 'disciplineCases', 'clubs', 'lessonPlans', 'schemesOfWork', 'sportsActivities'],
    librarian: ['libraryBooks', 'libraryLoans'],
    hrOfficer: ['staff', 'staffDirectory', 'teachers', 'staffAttendance', 'leaveRequests', 'recruitment'],
    storeManager: ['inventory', 'assets', 'purchaseOrders', 'purchaseRequests', 'quotations', 'goodsReceipts', 'supplierInvoices', 'maintenanceWorkOrders']
};
const normalizeRole = role => roleAliases[String(role || '').trim().toLowerCase().replace(/[\s_-]+/g, '')] || '';
const assignableRoles = new Set(Object.keys(rolePermissions));
const userMemberTypes = new Set(['student', 'teacher', 'staff', 'parent', 'visitor']);
const defaultUserMemberType = role => role === 'student' ? 'student'
    : role === 'parent' ? 'parent'
        : ['teacher', 'deputyHeadTeacher'].includes(role) ? 'teacher' : 'staff';
const validateUserMemberType = (value, role) => {
    const userType = String(value || defaultUserMemberType(role)).trim().toLowerCase();
    if (!userMemberTypes.has(userType)) {
        throw new HttpsError('invalid-argument', 'Choose a supported user member type.');
    }
    return userType;
};
const buildPermissions = role => Object.fromEntries((rolePermissions[role] || []).map(collection => [
    collection,
    { view: true, edit: (editableCollections[role] || []).includes(collection) }
]));

function validateSchoolId(value) {
    const schoolId = String(value || '').trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(schoolId)) {
        throw new HttpsError('invalid-argument', 'A valid School ID is required.');
    }
    return schoolId;
}

async function requirePlatformAdmin(request) {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to the App Admin panel.');
    if (request.auth.token.appAdmin !== true) {
        throw new HttpsError('permission-denied', 'Only an authorized App Admin can create schools.');
    }
    const user = await auth.getUser(request.auth.uid);
    const authTime = Number(request.auth.token.auth_time);
    const validAfter = user.tokensValidAfterTime
        ? Math.floor(Date.parse(user.tokensValidAfterTime) / 1000)
        : 0;
    if (!Number.isFinite(authTime) || authTime <= validAfter) {
        throw new HttpsError('unauthenticated', 'Your App Admin session has expired. Sign in again.');
    }
}

function isPlatformAdmin(request) {
    return request.auth?.token?.appAdmin === true;
}

async function writePlatformAdminAudit(request, action, { schoolId = '', targetId = '', details = {} } = {}) {
    const actor = request.auth?.token || {};
    try {
        await db.collection('platformAdminAudit').add({
            action,
            schoolId,
            targetId,
            details,
            actorUid: request.auth.uid,
            actorEmail: String(actor.email || '').slice(0, 254),
            createdAt: FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error(`Unable to record App Admin audit event for ${action}.`, error);
        throw new HttpsError(
            'internal',
            `The requested action may have succeeded, but audit logging failed (${action}). Verify the current state before retrying.`
        );
    }
}

exports.getPlatformAdminOverview = onCall(async request => {
    await requirePlatformAdmin(request);
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
        return { key: date.toISOString().slice(0, 7), label: date.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), count: 0 };
    });
    const [schoolSnapshot, accountCount, activeAccountCount, adminSnapshot] = await Promise.all([
        db.collection('schools').get(),
        db.collectionGroup('members').count().get(),
        db.collectionGroup('members').where('status', '==', 'active').count().get(),
        db.collectionGroup('members').where('role', '==', 'schoolAdmin').get()
    ]);
    const schools = schoolSnapshot.docs.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
    const plans = {};
    const subscriptionStatuses = {};
    let activeSchools = 0;
    let suspendedSchools = 0;
    let trialSchools = 0;
    const adminSchools = new Set(adminSnapshot.docs.map(snapshot => snapshot.ref.parent.parent?.id).filter(Boolean));
    for (const school of schools) {
        const status = school.status || 'unknown';
        if (status === 'active') activeSchools += 1;
        if (status === 'suspended') suspendedSchools += 1;
        const plan = school.subscriptionPlan || 'Unassigned';
        plans[plan] = (plans[plan] || 0) + 1;
        const subscriptionStatus = school.subscriptionStatus || 'trialing';
        subscriptionStatuses[subscriptionStatus] = (subscriptionStatuses[subscriptionStatus] || 0) + 1;
        if (subscriptionStatus === 'trialing') trialSchools += 1;
        const createdAt = school.createdAt?.toDate?.();
        if (createdAt) {
            const key = `${createdAt.getUTCFullYear()}-${String(createdAt.getUTCMonth() + 1).padStart(2, '0')}`;
            const month = months.find(item => item.key === key);
            if (month) month.count += 1;
        }
    }
    const recentAudit = await db.collection('platformAdminAudit').orderBy('createdAt', 'desc').limit(8).get();
    return {
        totalSchools: schools.length,
        activeSchools,
        suspendedSchools,
        trialSchools,
        totalAccounts: accountCount.data().count,
        activeAccounts: activeAccountCount.data().count,
        schoolsWithAdmin: adminSchools.size,
        schoolsNeedingAdmin: Math.max(0, schools.length - adminSchools.size),
        plans,
        subscriptionStatuses,
        registrationsByMonth: months,
        recentActivity: recentAudit.docs.map(snapshot => {
            const item = snapshot.data();
            return {
                action: item.action || 'Platform update',
                schoolId: item.schoolId || '',
                targetId: item.targetId || '',
                actorEmail: item.actorEmail || '',
                createdAt: item.createdAt?.toDate?.().toISOString() || ''
            };
        })
    };
});

exports.listPlatformAdminAudit = onCall(async request => {
    await requirePlatformAdmin(request);
    const requestedLimit = Number(request.data?.limit);
    const limit = Number.isInteger(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 50;
    const snapshot = await db.collection('platformAdminAudit').orderBy('createdAt', 'desc').limit(limit).get();
    return {
        entries: snapshot.docs.map(item => {
            const data = item.data();
            return {
                id: item.id,
                action: data.action || 'Platform update',
                schoolId: data.schoolId || '',
                targetId: data.targetId || '',
                actorUid: data.actorUid || '',
                actorEmail: data.actorEmail || '',
                details: data.details || {},
                createdAt: data.createdAt?.toDate?.().toISOString() || ''
            };
        })
    };
});

exports.registerPlatformAdminSession = onCall(async request => {
    await requirePlatformAdmin(request);
    const sessionId = String(request.data?.sessionId || '');
    const userAgent = String(request.data?.userAgent || '').slice(0, 240);
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(sessionId)) {
        throw new HttpsError('invalid-argument', 'A valid browser session ID is required.');
    }
    const sessionRef = db.doc(`platformAdminSessions/${request.auth.uid}/sessions/${sessionId}`);
    const existing = await sessionRef.get();
    await sessionRef.set({
        userAgent,
        createdAt: existing.data()?.createdAt || FieldValue.serverTimestamp(),
        lastSeenAt: FieldValue.serverTimestamp(),
        endedAt: null
    });
    return { sessionId };
});

exports.endPlatformAdminSession = onCall(async request => {
    await requirePlatformAdmin(request);
    const sessionId = String(request.data?.sessionId || '');
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(sessionId)) {
        throw new HttpsError('invalid-argument', 'A valid browser session ID is required.');
    }
    await db.doc(`platformAdminSessions/${request.auth.uid}/sessions/${sessionId}`).set({
        endedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return { success: true };
});

exports.listPlatformAdminSessions = onCall(async request => {
    await requirePlatformAdmin(request);
    const sessions = await db.collection(`platformAdminSessions/${request.auth.uid}/sessions`)
        .orderBy('lastSeenAt', 'desc').limit(20).get();
    return { sessions: sessions.docs.map(snapshot => {
        const item = snapshot.data();
        return {
            id: snapshot.id,
            userAgent: item.userAgent || '',
            createdAt: item.createdAt?.toDate?.().toISOString() || '',
            lastSeenAt: item.lastSeenAt?.toDate?.().toISOString() || '',
            endedAt: item.endedAt?.toDate?.().toISOString() || ''
        };
    }) };
});

exports.revokePlatformAdminSessions = onCall(async request => {
    await requirePlatformAdmin(request);
    await auth.revokeRefreshTokens(request.auth.uid);
    await writePlatformAdminAudit(request, 'admin.sessions.revoked', {
        targetId: request.auth.uid,
        details: { scope: 'all-device-sessions' }
    });
    return { success: true };
});

function schoolIdDate(date) {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const year = String(date.getUTCFullYear());
    return `${day}${month}${year}`;
}

exports.getPublicPlatformStats = onCall(async () => {
    const cacheAgeMs = Date.now() - publicStatsCacheTime;
    if (publicStatsCache && cacheAgeMs < 60_000) return publicStatsCache;

    const [schools, parents, students, staff] = await Promise.all([
        db.collection('schools').count().get(),
        db.collectionGroup('parents').count().get(),
        db.collectionGroup('students').count().get(),
        db.collectionGroup('staff').count().get()
    ]);
    publicStatsCache = {
        schools: schools.data().count,
        parents: parents.data().count,
        students: students.data().count,
        staff: staff.data().count
    };
    publicStatsCacheTime = Date.now();
    return publicStatsCache;
});

const schoolAnalyticsModules = [
    { name: 'Academic', department: 'Academic', collections: ['students', 'parents', 'staff', 'teachers', 'classes', 'subjects', 'attendance', 'assessments', 'reportCards', 'examResults', 'timetables', 'curriculum', 'streams', 'lessonPlans', 'schemesOfWork', 'transcripts', 'unebExams'] },
    { name: 'E-Learning', department: 'Academic', collections: ['studyMaterials', 'quizzes', 'onlineClasses', 'questionBank', 'learningAnalytics'] },
    { name: 'Student Life', department: 'Student Affairs', collections: ['disciplineCases', 'clubs', 'sportsActivities', 'counseling', 'healthRecords', 'certificates', 'alumni', 'boardingRecords'] },
    { name: 'Admissions', department: 'Admissions', collections: ['admissions', 'applications', 'interviews', 'admissionLetters', 'waitingList', 'studentTransfers'] },
    { name: 'Finance', department: 'Finance', collections: ['fees', 'feeInvoices', 'expenses'] },
    { name: 'Payroll', department: 'HR', collections: ['payroll', 'paySlips', 'statutoryReturns', 'payrollReports', 'staffAttendance', 'leaveRequests', 'recruitment'] },
    { name: 'Procurement', department: 'Procurement', collections: ['suppliers', 'purchaseOrders', 'purchaseRequests', 'purchaseComparisons', 'quotations', 'goodsReceipts', 'supplierInvoices'] },
    { name: 'Operations', department: 'Operations', collections: ['inventory', 'assets', 'maintenanceWorkOrders', 'transportRoutes'] },
    { name: 'Communication', department: 'Communication', collections: ['notices', 'smsAlerts', 'smsMessages', 'announcements', 'notifications'] },
    { name: 'Front Office', department: 'Front Office', collections: ['visitors', 'appointments', 'enquiries', 'incomingMail', 'followUps', 'dispatches', 'callLogs', 'visitorLogs', 'calendarEvents', 'schoolDocuments'] },
    { name: 'System', department: 'System', collections: ['settings', 'inventorySettings', 'schoolProfile', 'idCards', 'ministryReports', 'emisReports'] }
];
const schoolAnalyticsCollectionNames = [...new Set(schoolAnalyticsModules.flatMap(module => module.collections))];
const schoolAnalyticsCache = new Map();

exports.getSchoolAnalytics = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const schoolSnapshot = await db.doc(`schools/${schoolId}`).get();
    if (!schoolSnapshot.exists || schoolSnapshot.data()?.status !== 'active') {
        throw new HttpsError('not-found', 'The active school was not found.');
    }
    const cached = schoolAnalyticsCache.get(schoolId);
    if (cached && Date.now() - cached.createdAt < 30_000) return cached.value;

    const memberSnapshot = await db.collection(`schools/${schoolId}/members`).get();
    const membersByRole = {};
    let activeMembers = 0;
    memberSnapshot.forEach(member => {
        const data = member.data();
        const role = String(data.role || 'Other');
        membersByRole[role] = (membersByRole[role] || 0) + 1;
        if (data.status === 'active') activeMembers += 1;
    });

    const collectionCounts = {};
    for (let index = 0; index < schoolAnalyticsCollectionNames.length; index += 10) {
        const batch = schoolAnalyticsCollectionNames.slice(index, index + 10);
        const counts = await Promise.all(batch.map(async name => {
            const result = await db.collection(`schools/${schoolId}/${name}`).count().get();
            return [name, result.data().count];
        }));
        counts.forEach(([name, count]) => { collectionCounts[name] = count; });
    }
    const modules = schoolAnalyticsModules.map(module => ({
        name: module.name,
        department: module.department,
        collectionCount: module.collections.length,
        records: module.collections.reduce((total, name) => total + collectionCounts[name], 0)
    }));
    const value = {
        totalUsers: memberSnapshot.size,
        activeUsers: activeMembers,
        membersByRole,
        collectionCounts,
        totalRecords: Object.values(collectionCounts).reduce((total, count) => total + count, 0),
        modulesWithRecords: modules.filter(module => module.records > 0).length,
        modules
    };
    schoolAnalyticsCache.set(schoolId, { createdAt: Date.now(), value });
    return value;
});

exports.createSchool = onCall(async request => {
    await requirePlatformAdmin(request);
    const name = String(request.data?.name || '').trim();
    const countryCode = String(request.data?.countryCode || '').trim().toUpperCase();
    const logoURL = String(request.data?.logoURL || '').trim();
    if (name.length < 2 || name.length > 120) {
        throw new HttpsError('invalid-argument', 'Enter a school name between 2 and 120 characters.');
    }
    if (!/^[A-Z]{2}$/.test(countryCode)) {
        throw new HttpsError('invalid-argument', 'Enter a two-letter ISO country code, such as UG.');
    }
    if (logoURL) {
        let parsedLogo;
        try {
            parsedLogo = new URL(logoURL);
        } catch {
            throw new HttpsError('invalid-argument', 'Enter a valid HTTPS logo URL.');
        }
        if (parsedLogo.protocol !== 'https:') {
            throw new HttpsError('invalid-argument', 'School logo URLs must use HTTPS.');
        }
    }

    const dateSuffix = schoolIdDate(new Date());
    const trialEndsAt = new Date();
    trialEndsAt.setUTCDate(trialEndsAt.getUTCDate() + 30);
    const counterRef = db.doc('platformMetadata/schoolSequence');
    const schoolId = await db.runTransaction(async transaction => {
        const counterSnapshot = await transaction.get(counterRef);
        let nextSequence = (counterSnapshot.data()?.lastSequence || 0) + 1;
        if (!Number.isSafeInteger(nextSequence) || nextSequence < 1) {
            throw new HttpsError('resource-exhausted', 'The school ID sequence is unavailable.');
        }
        let allocatedId;
        let schoolRef;
        let existingSchool;
        for (let attempt = 0; attempt < 10; attempt += 1) {
            allocatedId = `SCH-${countryCode}-${String(nextSequence).padStart(4, '0')}-${dateSuffix}`;
            schoolRef = db.doc(`schools/${allocatedId}`);
            existingSchool = await transaction.get(schoolRef);
            if (!existingSchool.exists) break;
            nextSequence += 1;
        }
        if (existingSchool?.exists) {
            throw new HttpsError('already-exists', 'The generated School ID is already in use. Please retry.');
        }
        transaction.set(counterRef, {
            lastSequence: nextSequence,
            updatedAt: FieldValue.serverTimestamp()
        });
        transaction.create(schoolRef, {
            schoolId: allocatedId,
            name,
            countryCode,
            logoURL,
            status: 'active',
            subscriptionPlan: 'Starter',
            subscriptionStatus: 'trialing',
            billingCycle: 'annual',
            renewalDate: trialEndsAt.toISOString().slice(0, 10),
            createdAt: FieldValue.serverTimestamp(),
            createdBy: request.auth.uid
        });
        return allocatedId;
    });

    await writePlatformAdminAudit(request, 'school.created', {
        schoolId,
        targetId: schoolId,
        details: { name, countryCode }
    });
    return { schoolId, name, countryCode, logoURL };
});

exports.listPlatformSchools = onCall(async request => {
    await requirePlatformAdmin(request);
    const requestedPageSize = Number(request.data?.pageSize);
    const pageSize = [10, 25, 50, 100, 200].includes(requestedPageSize) ? requestedPageSize : 50;
    const afterSchoolId = String(request.data?.afterSchoolId || '');
    const searchTerm = String(request.data?.searchTerm || '').trim().toLowerCase().slice(0, 120);
    const pageOffset = Number.isSafeInteger(Number(request.data?.pageOffset))
        ? Math.max(0, Math.min(1_000_000, Number(request.data.pageOffset)))
        : 0;
    const activeSchoolCount = (await db.collection('schools').where('status', '==', 'active').count().get()).data().count;
    let matchingDocs;
    let pageDocs;
    let hasMore;
    if (searchTerm) {
        const allSchools = await db.collection('schools').orderBy(FieldPath.documentId()).get();
        matchingDocs = allSchools.docs.filter(snapshot => {
            const school = snapshot.data();
            return [
                snapshot.id,
                school.name,
                school.schoolName,
                school.countryCode,
                school.status,
                school.subscriptionPlan,
                school.subscriptionStatus
            ].some(value => String(value || '').toLowerCase().includes(searchTerm));
        });
        pageDocs = matchingDocs.slice(pageOffset, pageOffset + pageSize);
        hasMore = pageOffset + pageDocs.length < matchingDocs.length;
    } else {
        let query = db.collection('schools').orderBy(FieldPath.documentId()).limit(pageSize + 1);
        if (afterSchoolId) query = query.startAfter(afterSchoolId);
        const snapshot = await query.get();
        hasMore = snapshot.docs.length > pageSize;
        pageDocs = snapshot.docs.slice(0, pageSize);
    }
    const result = await Promise.all(pageDocs.map(async schoolSnapshot => {
        const school = schoolSnapshot.data();
        const members = schoolSnapshot.ref.collection('members');
        const [count, admins] = await Promise.all([
            members.count().get(),
            members.where('role', '==', 'schoolAdmin').count().get()
        ]);
        return {
            id: schoolSnapshot.id,
            name: school.name || school.schoolName || schoolSnapshot.id,
            countryCode: school.countryCode || '',
            status: school.status || 'unknown',
            logoURL: school.logoURL || '',
            subscriptionPlan: school.subscriptionPlan || 'Starter',
            subscriptionStatus: school.subscriptionStatus || 'trialing',
            billingCycle: school.billingCycle || 'annual',
            renewalDate: school.renewalDate || '',
            disabledFeatures: Array.isArray(school.disabledFeatures) ? school.disabledFeatures : [],
            createdAt: school.createdAt?.toDate?.().toISOString() || '',
            memberCount: count.data().count,
            schoolAdminCount: admins.data().count
        };
    }));
    const totalCount = await db.collection('schools').count().get();
    return {
        schools: result,
        nextAfterSchoolId: searchTerm ? null : hasMore ? pageDocs[pageDocs.length - 1].id : null,
        nextPageOffset: searchTerm && hasMore ? pageOffset + pageDocs.length : null,
        totalCount: totalCount.data().count,
        matchingCount: searchTerm ? matchingDocs.length : totalCount.data().count,
        activeSchoolCount
    };
});

exports.listPlatformSchoolAccounts = onCall(async request => {
    await requirePlatformAdmin(request);
    const schoolId = validateSchoolId(request.data?.schoolId);
    const schoolSnapshot = await db.doc(`schools/${schoolId}`).get();
    if (!schoolSnapshot.exists) throw new HttpsError('not-found', 'School not found.');
    const requestedPageSize = Number(request.data?.pageSize);
    const pageSize = [10, 25, 50, 100, 200].includes(requestedPageSize) ? requestedPageSize : 200;
    const afterUid = String(request.data?.afterUid || '');
    const searchTerm = String(request.data?.searchTerm || '').trim().toLowerCase().slice(0, 120);
    const roleFilter = String(request.data?.role || '').trim().slice(0, 50);
    const statusFilter = String(request.data?.status || '').trim().slice(0, 30);
    const pageOffset = Number.isSafeInteger(Number(request.data?.pageOffset))
        ? Math.max(0, Math.min(1_000_000, Number(request.data.pageOffset)))
        : 0;
    let pageSnapshots;
    let hasMore;
    let matchingCount;
    const accountsRef = db.collection(`schools/${schoolId}/members`);
    const useOffsetPaging = Boolean(searchTerm || roleFilter || statusFilter);
    if (useOffsetPaging) {
        const snapshot = await accountsRef.orderBy(FieldPath.documentId()).get();
        const matches = snapshot.docs.filter(memberSnapshot => {
            const member = memberSnapshot.data();
            if (roleFilter && member.role !== roleFilter) return false;
            if (statusFilter && member.status !== statusFilter) return false;
            if (!searchTerm) return true;
            return [
                member.fullName,
                member.email,
                member.role,
                member.userId,
                member.status,
                memberSnapshot.id
            ].some(value => String(value || '').toLowerCase().includes(searchTerm));
        });
        matchingCount = matches.length;
        pageSnapshots = matches.slice(pageOffset, pageOffset + pageSize);
        hasMore = pageOffset + pageSnapshots.length < matches.length;
    } else {
        let query = accountsRef.orderBy(FieldPath.documentId()).limit(pageSize + 1);
        if (afterUid) query = query.startAfter(db.doc(`schools/${schoolId}/members/${afterUid}`));
        const snapshot = await query.get();
        hasMore = snapshot.docs.length > pageSize;
        pageSnapshots = snapshot.docs.slice(0, pageSize);
        matchingCount = (await accountsRef.count().get()).data().count;
    }
    const totalCount = useOffsetPaging
        ? (await accountsRef.count().get()).data().count
        : matchingCount;
    const accounts = pageSnapshots.map(memberSnapshot => {
        const member = memberSnapshot.data();
        return {
            uid: memberSnapshot.id,
            fullName: member.fullName || '',
            userId: member.userId || '',
            email: member.email || '',
            phone: member.phone || '',
            role: member.role || '',
            status: member.status || 'unknown',
            linkedRecordId: member.linkedRecordId || '',
            assignedClassIds: Array.isArray(member.assignedClassIds) ? member.assignedClassIds : [],
            createdAt: member.createdAt?.toDate?.().toISOString() || ''
        };
    });
    return {
        accounts,
        nextAfterUid: useOffsetPaging ? null : hasMore ? accounts[accounts.length - 1].uid : null,
        nextPageOffset: useOffsetPaging && hasMore ? pageOffset + accounts.length : null,
        totalCount,
        matchingCount
    };
});

exports.updatePlatformSchool = onCall(async request => {
    await requirePlatformAdmin(request);
    const schoolId = validateSchoolId(request.data?.schoolId);
    const name = String(request.data?.name || '').trim();
    const countryCode = String(request.data?.countryCode || '').trim().toUpperCase();
    const logoURL = String(request.data?.logoURL || '').trim();
    const subscriptionPlan = String(request.data?.subscriptionPlan || '');
    const subscriptionStatus = String(request.data?.subscriptionStatus || '');
    const billingCycle = String(request.data?.billingCycle || '');
    const renewalDate = String(request.data?.renewalDate || '').trim();
    const disabledFeatures = request.data?.disabledFeatures;
    if (name.length < 2 || name.length > 120) {
        throw new HttpsError('invalid-argument', 'Enter a school name between 2 and 120 characters.');
    }
    if (!/^[A-Z]{2}$/.test(countryCode)) {
        throw new HttpsError('invalid-argument', 'Enter a two-letter ISO country code, such as UG.');
    }
    if (logoURL) {
        let parsedLogo;
        try {
            parsedLogo = new URL(logoURL);
        } catch {
            throw new HttpsError('invalid-argument', 'Enter a valid HTTPS logo URL.');
        }
        if (parsedLogo.protocol !== 'https:') {
            throw new HttpsError('invalid-argument', 'School logo URLs must use HTTPS.');
        }
    }
    if (!['Starter', 'Standard', 'Enterprise'].includes(subscriptionPlan)
        || !['trialing', 'active', 'past_due', 'canceled'].includes(subscriptionStatus)
        || !['monthly', 'annual'].includes(billingCycle)) {
        throw new HttpsError('invalid-argument', 'Choose a supported subscription plan, status, and billing cycle.');
    }
    if (renewalDate && (!/^\d{4}-\d{2}-\d{2}$/.test(renewalDate)
        || Number.isNaN(Date.parse(`${renewalDate}T00:00:00.000Z`))
        || new Date(`${renewalDate}T00:00:00.000Z`).toISOString().slice(0, 10) !== renewalDate)) {
        throw new HttpsError('invalid-argument', 'Enter a valid renewal date.');
    }
    if (disabledFeatures !== undefined && (!Array.isArray(disabledFeatures) || disabledFeatures.length > 250
        || disabledFeatures.some(feature => typeof feature !== 'string'
            || !/^(?:department:[a-z0-9]+|module:[a-z0-9]+:[a-z0-9]+)$/.test(feature))
        || new Set(disabledFeatures).size !== disabledFeatures.length)) {
        throw new HttpsError('invalid-argument', 'Choose valid school feature restrictions.');
    }
    const schoolRef = db.doc(`schools/${schoolId}`);
    const schoolSnapshot = await schoolRef.get();
    if (!schoolSnapshot.exists) throw new HttpsError('not-found', 'School not found.');
    const updates = {
        name,
        countryCode,
        logoURL,
        subscriptionPlan,
        subscriptionStatus,
        billingCycle,
        renewalDate,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: request.auth.uid
    };
    if (disabledFeatures !== undefined) updates.disabledFeatures = disabledFeatures;
    const savedDisabledFeatures = disabledFeatures
        ?? (Array.isArray(schoolSnapshot.data().disabledFeatures) ? schoolSnapshot.data().disabledFeatures : []);
    await schoolRef.update(updates);
    await writePlatformAdminAudit(request, 'school.updated', {
        schoolId,
        targetId: schoolId,
        details: {
            nameChanged: schoolSnapshot.data().name !== name,
            subscriptionPlan,
            subscriptionStatus,
            disabledFeatureCount: savedDisabledFeatures.length
        }
    });
    return { schoolId, name, countryCode, logoURL, subscriptionPlan, subscriptionStatus, billingCycle, renewalDate, disabledFeatures: savedDisabledFeatures };
});

exports.setPlatformSchoolStatus = onCall(async request => {
    await requirePlatformAdmin(request);
    const schoolId = validateSchoolId(request.data?.schoolId);
    const status = request.data?.status;
    if (!['active', 'suspended'].includes(status)) {
        throw new HttpsError('invalid-argument', 'School status must be active or suspended.');
    }
    const schoolRef = db.doc(`schools/${schoolId}`);
    const schoolSnapshot = await schoolRef.get();
    if (!schoolSnapshot.exists) throw new HttpsError('not-found', 'School not found.');
    await schoolRef.update({ status, updatedAt: FieldValue.serverTimestamp() });
    await writePlatformAdminAudit(request, `school.${status}`, { schoolId, targetId: schoolId });
    return { schoolId, status };
});

async function requireSchoolAdmin(request, schoolId) {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to manage school accounts.');
    if (isPlatformAdmin(request)) {
        await requirePlatformAdmin(request);
        return { platformAdmin: true };
    }
    const callerRef = db.doc(`schools/${schoolId}/members/${request.auth.uid}`);
    const callerSnapshot = await callerRef.get();
    const caller = callerSnapshot.data();
    if (!callerSnapshot.exists || caller.status !== 'active' || caller.mustChangePassword === true
        || !privilegedRoles.has(caller.role)) {
        throw new HttpsError('permission-denied', 'Only an active school administrator can manage accounts.');
    }
    return caller;
}

function sanitizeAccount(data, { allowSchoolAdmin = false, roleDefinition } = {}) {
    const role = roleDefinition?.baseRole || normalizeRole(data.role);
    if (!assignableRoles.has(role) && !(allowSchoolAdmin && role === 'schoolAdmin')) {
        throw new HttpsError('invalid-argument', 'Choose a supported role.');
    }
    const email = String(data.email || '').trim().toLowerCase();
    const fullName = String(data.fullName || '').trim();
    const userId = String(data.userId || '').trim().toLowerCase();
    if (!email || !fullName || !userId) {
        throw new HttpsError('invalid-argument', 'Name, User ID, and email are required.');
    }
    const linkedRecordId = String(data.linkedRecordId || '').trim();
    if (linkedRecordId.length > 120) {
        throw new HttpsError('invalid-argument', 'Linked record IDs must be 120 characters or fewer.');
    }
    const memberType = ['students', 'teachers', 'staff', 'parents', 'visitors'].includes(data.memberType)
        ? data.memberType
        : roleDefinition?.memberType || (role === 'student' ? 'students'
            : role === 'parent' ? 'parents'
                : role === 'teacher' || role === 'deputyHeadTeacher' ? 'teachers' : 'staff');
    const linkedRecordType = ({
        students: 'student',
        teachers: 'teacher',
        staff: 'staff',
        parents: 'parent',
        visitors: 'visitor'
    })[memberType];
    if (['student', 'parent'].includes(role)
        && ['students', 'parents'].includes(memberType) && !linkedRecordId) {
        throw new HttpsError('invalid-argument', `A linked ${role} record ID is required.`);
    }
    return {
        role,
        roleId: roleDefinition?.id || role,
        roleLabel: roleDefinition?.label || builtInRoleLabels[role] || role,
        userMemberType: validateUserMemberType(data.userMemberType, role),
            userMemberRecordId: String(data.userMemberRecordId || '').trim().slice(0, 120),
        memberType,
        email,
        fullName,
        userId,
        linkedRecordId,
        linkedRecordType,
        phone: String(data.phone || '').trim(),
        sections: Array.isArray(data.sections) ? data.sections.filter(section => typeof section === 'string').slice(0, 32) : [],
        assignedClassIds: Array.isArray(data.assignedClassIds)
            ? [...new Set(data.assignedClassIds.filter(classId => typeof classId === 'string').map(classId => classId.trim()).filter(Boolean))]
            : [],
        notificationPreferences: {
            WhatsApp: data.notificationPreferences?.WhatsApp === true,
            SMS: data.notificationPreferences?.SMS === true,
            Email: data.notificationPreferences?.Email === true,
            Push: data.notificationPreferences?.Push === true
        },
        profile: { name: fullName }
    };
}

async function validateAssignedClassIds(schoolId, role, classIds) {
    if (!['teacher', 'deputyHeadTeacher'].includes(role)) {
        if (classIds.length) throw new HttpsError('invalid-argument', 'Class assignments are only available for teaching roles.');
        return [];
    }
    if (classIds.length > 30 || classIds.some(classId => classId.length > 128 || classId.includes('/'))) {
        throw new HttpsError('invalid-argument', 'Choose up to 30 valid class assignments.');
    }
    if (role === 'teacher' && !classIds.length) {
        throw new HttpsError('invalid-argument', 'Assign at least one class to a teacher account.');
    }
    const snapshots = await Promise.all(classIds.map(classId =>
        db.doc(`schools/${schoolId}/classes/${classId}`).get()
    ));
    if (snapshots.some(snapshot => !snapshot.exists || snapshot.data()?.data?.deleted === true)) {
        throw new HttpsError('invalid-argument', 'One or more selected classes do not exist or are inactive.');
    }
    return classIds;
}

function validateAccountPassword(value) {
    const password = typeof value === 'string' ? value : '';
    if (password.length < 8 || password.length > 128) {
        throw new HttpsError(
            'invalid-argument',
            'Temporary passwords must be between 8 and 128 characters.'
        );
    }
    return password;
}

function validatePermanentPassword(value) {
    const password = validateAccountPassword(value);
    if (!/[a-z]/.test(password)
        || !/[A-Z]/.test(password)
        || !/[0-9]/.test(password)
        || !/[^A-Za-z0-9]/.test(password)) {
        throw new HttpsError(
            'invalid-argument',
            'Your new password must include uppercase, lowercase, a number, and a symbol.'
        );
    }
    return password;
}

function rolePermissionOptions() {
    return Object.fromEntries(Object.entries(rolePermissions).map(([role, collections]) => [
        role,
        {
            view: collections,
            edit: editableCollections[role] || []
        }
    ]));
}

const builtInRoleLabels = {
    deputyHeadTeacher: 'Deputy Head Teacher',
    bursar: 'Bursar',
    teacher: 'Teacher',
    librarian: 'Librarian',
    hrOfficer: 'HR Officer',
    storeManager: 'Store Manager',
    parent: 'Parent',
    student: 'Student'
};
const schoolAdminRoleDefinition = {
    id: 'schoolAdmin',
    label: 'School Admin',
    baseRole: 'schoolAdmin',
    memberType: 'staff',
    system: true,
    protected: true
};

function builtInRoleDefinitions() {
    return Object.entries(builtInRoleLabels).map(([baseRole, label]) => ({
        id: baseRole,
        label,
        baseRole,
        memberType: baseRole === 'student' ? 'students'
            : baseRole === 'parent' ? 'parents'
                : baseRole === 'teacher' || baseRole === 'deputyHeadTeacher' ? 'teachers' : 'staff',
        system: true,
        protected: true
    }));
}

async function getSchoolRoleDefinitions(schoolId) {
    const snapshot = await db.doc(`schools/${schoolId}/settings/accessRoles`).get();
    const customRoles = Array.isArray(snapshot.data()?.roles) ? snapshot.data().roles : [];
    return [...builtInRoleDefinitions(), schoolAdminRoleDefinition, ...customRoles];
}

async function resolveSchoolRole(schoolId, data, { allowSchoolAdmin = false } = {}) {
    const definitions = await getSchoolRoleDefinitions(schoolId);
    const requestedRoleId = String(data.roleId || '').trim();
    const normalizedRole = normalizeRole(data.role);
    const definition = requestedRoleId
        ? definitions.find(item => item.id === requestedRoleId)
        : definitions.find(item => item.id === normalizedRole || item.baseRole === normalizedRole);
    if (!definition || (requestedRoleId && normalizedRole && normalizedRole !== definition.baseRole)) {
        throw new HttpsError('invalid-argument', 'Choose a role from Role Management.');
    }
    if (definition.baseRole === 'schoolAdmin' && !allowSchoolAdmin) {
        throw new HttpsError('permission-denied', 'Only a School Admin can create another School Admin account.');
    }
    if (!assignableRoles.has(definition.baseRole) && definition.baseRole !== 'schoolAdmin') {
        throw new HttpsError('invalid-argument', 'Choose a supported role.');
    }
    return definition;
}

function customRoleId(label) {
    const slug = String(label || '').trim().toLowerCase()
        .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return `custom_${slug}`;
}

function sanitizePermissions(role, permissions) {
    if (permissions === undefined) return buildPermissions(role);
    if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) {
        throw new HttpsError('invalid-argument', 'Data permissions must be a collection permission map.');
    }
    const viewableCollections = new Set(rolePermissions[role] || []);
    const editableRoleCollections = new Set(editableCollections[role] || []);
    const sanitized = {};
    for (const [collection, access] of Object.entries(permissions)) {
        if (!viewableCollections.has(collection) || !access || typeof access !== 'object' || Array.isArray(access)) {
            throw new HttpsError('invalid-argument', `The ${collection} permission is not available for this role.`);
        }
        if (Object.keys(access).some(permission => !['view', 'edit', 'delete'].includes(permission))
            || Object.values(access).some(value => typeof value !== 'boolean')) {
            throw new HttpsError('invalid-argument', `The ${collection} permission contains an unsupported access level.`);
        }
        const permission = {
            view: access.view === true,
            edit: access.edit === true,
            delete: access.delete === true
        };
        if ((permission.edit || permission.delete) && !editableRoleCollections.has(collection)) {
            throw new HttpsError('permission-denied', `The ${role} role cannot edit or delete ${collection}.`);
        }
        if ((permission.edit || permission.delete) && !permission.view) {
            throw new HttpsError('invalid-argument', `Edit and delete access to ${collection} require view access.`);
        }
        if (permission.delete && !permission.edit) {
            throw new HttpsError('invalid-argument', `Delete access to ${collection} requires edit access.`);
        }
        if (permission.view || permission.edit || permission.delete) sanitized[collection] = permission;
    }
    return sanitized;
}

exports.getAssignableSchoolPermissions = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    return rolePermissionOptions();
});

exports.getAssignableSchoolRoles = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    return getSchoolRoleDefinitions(schoolId);
});

exports.saveAssignableSchoolRoles = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const roles = request.data?.roles;
    if (!Array.isArray(roles) || roles.length > 50) {
        throw new HttpsError('invalid-argument', 'Provide up to 50 custom roles.');
    }
    const seenLabels = new Set([
        ...Object.values(builtInRoleLabels),
        schoolAdminRoleDefinition.label
    ].map(label => label.toLowerCase()));
    const customRoles = roles.map(role => {
        const label = String(role?.label || '').trim().replace(/\s+/g, ' ');
        const baseRole = normalizeRole(role?.baseRole);
        const memberType = ['students', 'teachers', 'staff', 'parents', 'visitors'].includes(role?.memberType)
            ? role.memberType
            : baseRole === 'student' ? 'students'
                : baseRole === 'parent' ? 'parents'
                    : baseRole === 'teacher' || baseRole === 'deputyHeadTeacher' ? 'teachers' : 'staff';
        const normalizedLabel = label.toLowerCase();
        if (label.length < 2 || label.length > 40 || seenLabels.has(normalizedLabel)) {
            throw new HttpsError('invalid-argument', 'Role names must be unique and between 2 and 40 characters.');
        }
        if (!assignableRoles.has(baseRole)) {
            throw new HttpsError('invalid-argument', 'Choose a supported permission template for each role.');
        }
        seenLabels.add(normalizedLabel);
        return { id: customRoleId(label), label, baseRole, memberType, system: false, protected: false };
    });
    if (new Set(customRoles.map(role => role.id)).size !== customRoles.length) {
        throw new HttpsError('invalid-argument', 'Role names must produce unique IDs.');
    }
    const rolesRef = db.doc(`schools/${schoolId}/settings/accessRoles`);
    const existingRolesSnapshot = await rolesRef.get();
    const existingRoles = Array.isArray(existingRolesSnapshot.data()?.roles)
        ? existingRolesSnapshot.data().roles
        : [];
    const retainedRoleIds = new Set(customRoles.map(role => role.id));
    for (const role of existingRoles) {
        if (retainedRoleIds.has(role.id)) continue;
        const assignedAccounts = await db.collection(`schools/${schoolId}/members`)
            .where('roleId', '==', role.id).limit(1).get();
        if (!assignedAccounts.empty) {
            throw new HttpsError('failed-precondition', `${role.label} is assigned to an account and cannot be removed.`);
        }
    }
    await rolesRef.set({
        roles: customRoles,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: request.auth.uid
    }, { merge: true });
    return [...builtInRoleDefinitions(), schoolAdminRoleDefinition, ...customRoles];
});

exports.getAssignableSchoolClasses = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const snapshot = await db.collection(`schools/${schoolId}/classes`).limit(500).get();
    return snapshot.docs
        .filter(item => item.data().data?.deleted !== true)
        .map(item => {
            const record = item.data().data || item.data();
            return {
                id: item.id,
                name: String(record.name || record.className || record.streamName || item.id)
            };
        })
        .sort((left, right) => left.name.localeCompare(right.name));
});

exports.getAssignableSchoolRecords = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const recordType = request.data?.recordType;
    const supportedRecordTypes = ['students', 'teachers', 'staff', 'parents', 'visitors'];
    if (!supportedRecordTypes.includes(recordType)) {
        throw new HttpsError('invalid-argument', 'Choose a supported member type.');
    }
    const collections = recordType === 'visitors' ? ['visitors', 'visitorLogs'] : [recordType];
    const snapshots = await Promise.all(collections.map(collectionName =>
        db.collection(`schools/${schoolId}/${collectionName}`).get()
    ));
    const records = snapshots.flatMap(snapshot => snapshot.docs.map(item => {
            const document = item.data();
            const record = document.data || document;
            if (document.deleted === true || record.deleted === true) return null;
            const linkedStudentId = String(record.studentRecordId || record.studentId || record.linkedStudentId || '').trim();
            if (recordType === 'parents' && !linkedStudentId) return null;
            const parentName = String(record.parentName || record.parentFullName || record.guardianName || record.fatherName || '').trim();
            const visitorId = String(record.visitorId || item.id).trim();
            const name = String(
                (recordType === 'parents' ? parentName : '')
                || (recordType === 'visitors' ? record.visitorName : '')
                || record.fullName
                || record.name
                || record.studentName
                || record.staffName
                || [record.firstName, record.middleName, record.lastName].filter(Boolean).join(' ')
                || item.id
            ).trim();
            return {
                id: recordType === 'parents' ? linkedStudentId : recordType === 'visitors' ? visitorId : item.id,
                memberId: recordType === 'parents' ? item.id : visitorId,
                displayId: String(
                    (recordType === 'parents' ? record.parentId : '')
                    || (recordType === 'visitors' ? visitorId : '')
                    || record.admissionNo
                    || record.studentId
                    || record.staffId
                    || record.employeeId
                    || record.employeeNo
                    || item.id
                ),
                name,
                department: String(
                    record.department
                    || record.departmentName
                    || record.staffDepartment
                    || ''
                ).trim(),
                email: String(record.email || record.emailAddress || record.contactEmail || record.staffEmail || '').trim(),
                phone: String(record.phone || record.mobile || record.mobileNumber || record.contactNumber || '').trim(),
                parentName: recordType === 'parents' ? name : String(record.parentName || record.parentFullName || record.guardianName || record.fatherName || '').trim(),
                parentEmail: recordType === 'parents'
                    ? String(record.email || record.emailAddress || '').trim()
                    : String(record.parentEmail || record.guardianEmail || record.fatherEmail || '').trim(),
                parentPhone: recordType === 'parents'
                    ? String(record.mobile || record.phone || '').trim()
                    : String(record.parentPhone || record.guardianPhone || record.fatherPhone || record.parentMobile || '').trim(),
                group: recordType === 'parents'
                    ? `Student: ${String(record.studentName || linkedStudentId)}`
                    : String(record.className || record.class || record.section || '').trim()
            };
        }));
    const uniqueRecords = new Map(records.filter(Boolean).map(record => [`${recordType}:${record.id}`, record]));
    return Array.from(uniqueRecords.values())
        .filter(Boolean)
        .sort((left, right) => left.name.localeCompare(right.name) || left.id.localeCompare(right.id));
});

exports.getAssignableNoticeRecipients = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const members = await db.collection(`schools/${schoolId}/members`)
        .where('role', '==', 'parent')
        .get();
    const activeParents = members.docs.filter(parent => parent.data().status === 'active');
    const linkedStudents = await Promise.all(activeParents.map(async parent => {
        const links = await parent.ref.collection('linkedStudents').get();
        return links.docs.map(link => ({
            parentUid: parent.id,
            parentName: String(parent.data().fullName || parent.data().name || parent.data().email || 'Parent'),
            studentId: link.id
        }));
    }));
    const linkedRecipients = linkedStudents.flat();
    const studentIds = [...new Set(linkedRecipients.map(recipient => recipient.studentId))];
    const students = await Promise.all(studentIds.map(studentId =>
        db.doc(`schools/${schoolId}/students/${studentId}`).get()
    ));
    const studentNames = new Map(students.map(student => {
        const data = student.data()?.data || {};
        return [student.id, String(data.fullName || data.name || data.studentName
            || [data.firstName, data.lastName].filter(Boolean).join(' ') || student.id)];
    }));
    return linkedRecipients.map(recipient => ({
        ...recipient,
        studentName: studentNames.get(recipient.studentId) || recipient.studentId
    })).sort((left, right) =>
        left.parentName.localeCompare(right.parentName) || left.studentName.localeCompare(right.studentName)
    );
});

exports.getLinkedSchoolRecords = onCall(async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to view linked student records.');
    const schoolId = validateSchoolId(request.data?.schoolId);
    const collectionName = String(request.data?.collectionName || '');
    if (!linkedRecordCollections.has(collectionName)) {
        throw new HttpsError('invalid-argument', 'Choose a supported student record collection.');
    }

    const schoolRef = db.doc(`schools/${schoolId}`);
    const memberRef = schoolRef.collection('members').doc(request.auth.uid);
    const [schoolSnapshot, memberSnapshot] = await Promise.all([schoolRef.get(), memberRef.get()]);
    if (!schoolSnapshot.exists || schoolSnapshot.data().status !== 'active'
        || !memberSnapshot.exists || memberSnapshot.data().status !== 'active'
        || memberSnapshot.data().mustChangePassword === true) {
        throw new HttpsError('permission-denied', 'This account does not have active access to school records.');
    }

    const member = memberSnapshot.data();
    if (!['parent', 'student'].includes(member.role)
        || member.permissions?.[collectionName]?.view !== true) {
        throw new HttpsError('permission-denied', 'This account does not have permission to view these records.');
    }

    let studentIds;
    if (member.role === 'student') {
        studentIds = member.linkedRecordType === 'student' && member.linkedRecordId
            ? [String(member.linkedRecordId)]
            : [];
    } else {
        const links = await memberRef.collection('linkedStudents').get();
        studentIds = links.docs.map(link => link.id);
    }
    if (studentIds.length > 30) {
        throw new HttpsError('failed-precondition', 'This account is linked to more than 30 students. Contact the school administrator.');
    }
    if (!studentIds.length) return { records: [] };

    const studentSnapshots = await Promise.all(studentIds.map(studentId =>
        schoolRef.collection('students').doc(studentId).get()
    ));
    const linkedChildren = studentSnapshots.filter(snapshot => snapshot.exists).map(snapshot => {
        const data = snapshot.data().data || {};
        return {
            id: snapshot.id,
            admissionNo: String(data.admissionNo || data.admissionNumber || '')
        };
    });
    const admissionNumbers = [...new Set(linkedChildren.map(child => child.admissionNo).filter(Boolean))];
    const documents = [];
    if (collectionName === 'students') {
        documents.push(...studentSnapshots.filter(snapshot => snapshot.exists));
    } else {
        const recordsRef = schoolRef.collection(collectionName);
        const [byStudentId, byMemberId, byStudentAdmission, byMemberAdmission, byDocumentId] = await Promise.all([
            recordsRef.where('data.studentId', 'in', studentIds).get(),
            collectionName === 'attendance'
                ? recordsRef.where('data.memberId', 'in', studentIds).get()
                : Promise.resolve({ docs: [] }),
            ['attendance', 'fees'].includes(collectionName) && admissionNumbers.length
                ? recordsRef.where('data.studentId', 'in', admissionNumbers).get()
                : Promise.resolve({ docs: [] }),
            collectionName === 'attendance' && admissionNumbers.length
                ? recordsRef.where('data.memberId', 'in', admissionNumbers).get()
                : Promise.resolve({ docs: [] }),
            recordsRef.where(FieldPath.documentId(), 'in', studentIds).get()
        ]);
        const uniqueRecords = new Map([
            ...byStudentId.docs,
            ...byMemberId.docs,
            ...byStudentAdmission.docs,
            ...byMemberAdmission.docs,
            ...byDocumentId.docs
        ].map(snapshot => [snapshot.id, snapshot]));
        documents.push(...uniqueRecords.values());
    }
    return {
        records: documents
            .filter(snapshot => snapshot.data().data?.deleted !== true)
            .filter(snapshot => collectionName !== 'examResults'
                || isPublishedRecord(snapshot.data().data || {}))
            .map(snapshot => {
                const data = snapshot.data().data || {};
                const linkedChild = ['attendance', 'fees'].includes(collectionName)
                    ? linkedChildren.find(child => [data.studentId, data.memberId, snapshot.id]
                        .some(identifier => identifier
                            && (String(identifier) === child.id
                                || child.admissionNo && String(identifier) === child.admissionNo)))
                    : null;
                return {
                    id: snapshot.id,
                    data: linkedChild ? { ...data, studentId: linkedChild.id } : data,
                    version: snapshot.data().version || 0
                };
            })
    };
});

exports.getParentPortalDashboardSummary = onCall({ cors: true }, async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to view the parent dashboard.');
    const schoolId = validateSchoolId(request.data?.schoolId);
    const schoolRef = db.doc(`schools/${schoolId}`);
    const memberRef = schoolRef.collection('members').doc(request.auth.uid);
    const [schoolSnapshot, memberSnapshot] = await Promise.all([schoolRef.get(), memberRef.get()]);
    if (!schoolSnapshot.exists || schoolSnapshot.data().status !== 'active'
        || !memberSnapshot.exists || memberSnapshot.data().status !== 'active'
        || memberSnapshot.data().mustChangePassword === true) {
        throw new HttpsError('permission-denied', 'This account does not have active access to school records.');
    }
    if (memberSnapshot.data().role !== 'parent') {
        throw new HttpsError('permission-denied', 'Only parent accounts can view the parent dashboard.');
    }

    const links = await memberRef.collection('linkedStudents').get();
    const studentIds = links.docs.map(link => link.id);
    if (studentIds.length > 30) {
        throw new HttpsError('failed-precondition', 'This account is linked to more than 30 students. Contact the school administrator.');
    }
    if (!studentIds.length) {
        return {
            children: [],
            attendance: [],
            reportCards: [],
            assessments: [],
            fees: [],
            idCards: [],
            certificates: [],
            noticeCount: 0,
            noticeCards: []
        };
    }

    const studentSnapshots = await Promise.all(studentIds.map(studentId =>
        schoolRef.collection('students').doc(studentId).get()
    ));
    const studentById = new Map(studentSnapshots.map(snapshot => [
        snapshot.id,
        snapshot.exists ? snapshot.data().data || {} : {}
    ]));
    const children = studentIds.map(studentId => {
        const record = studentById.get(studentId) || {};
        const admissionNumber = String(record.admissionNo || record.admissionNumber || '');
        return {
            id: studentId,
            fullName: String(record.fullName || record.name || record.studentName
                || [record.firstName, record.lastName].filter(Boolean).join(' ') || 'Student'),
            admissionNo: admissionNumber,
            displayId: admissionNumber,
            className: String(record.className || record.class || ''),
            section: String(record.section || record.sectionName || '')
        };
    });
    const admissionNumbers = [...new Set(children.map(child => child.admissionNo).filter(Boolean))];
    const idCardsRef = schoolRef.collection('idCards');
    const idCardQueries = [];
    if (studentIds.length) {
        idCardQueries.push(idCardsRef.where('data.studentId', 'in', studentIds).get());
    }
    if (admissionNumbers.length) {
        idCardQueries.push(idCardsRef.where('data.memberId', 'in', admissionNumbers).get());
    }
    const idCardSnapshots = idCardQueries.length ? await Promise.all(idCardQueries) : [];
    const linkedIdCards = new Map(idCardSnapshots.flatMap(snapshot => snapshot.docs)
        .map(snapshot => [snapshot.id, snapshot]));
    const idCards = [...linkedIdCards.values()].flatMap(snapshot => {
        const data = snapshot.data().data || {};
        if (snapshot.data().deleted === true || data.deleted === true
            || String(data.memberType || '').trim().toLowerCase() !== 'student'
            || !String(data.memberName || '').trim() || !String(data.memberId || '').trim()) {
            return [];
        }
        const linkedChild = children.find(child =>
            String(data.studentId || '') === child.id
            || (child.admissionNo && String(data.memberId || '').trim() === child.admissionNo)
        );
        if (!linkedChild) return [];
        const card = { id: snapshot.id, studentId: linkedChild.id };
        [
            'memberName', 'memberId', 'memberType', 'designation', 'department',
            'division', 'validUntil', 'emergency', 'status', 'primary', 'secondary',
            'schoolName', 'schoolAddress', 'photo', 'logo', 'qrToken'
        ].forEach(field => {
            const value = data[field];
            if (typeof value === 'string' || typeof value === 'number') {
                card[field] = String(value).slice(0, field === 'photo' || field === 'logo' ? 4096 : 300);
            }
        });
        return [card];
    });
    const certificatesRef = schoolRef.collection('certificates');
    const certificateQueries = [];
    if (studentIds.length) {
        certificateQueries.push(certificatesRef.where('data.studentId', 'in', studentIds).get());
        certificateQueries.push(certificatesRef.where('data.memberRecordId', 'in', studentIds).get());
        certificateQueries.push(certificatesRef.where('data.studentRecordId', 'in', studentIds).get());
        certificateQueries.push(certificatesRef.where('data.memberId', 'in', studentIds).get());
        certificateQueries.push(certificatesRef.where(FieldPath.documentId(), 'in', studentIds).get());
    }
    if (admissionNumbers.length) {
        certificateQueries.push(certificatesRef.where('data.studentId', 'in', admissionNumbers).get());
        certificateQueries.push(certificatesRef.where('data.memberRecordId', 'in', admissionNumbers).get());
        certificateQueries.push(certificatesRef.where('data.studentRecordId', 'in', admissionNumbers).get());
        certificateQueries.push(certificatesRef.where('data.memberId', 'in', admissionNumbers).get());
    }
    const certificateSnapshots = certificateQueries.length ? await Promise.all(certificateQueries) : [];
    const linkedCertificateSnapshots = new Map(certificateSnapshots.flatMap(snapshot => snapshot.docs)
        .map(snapshot => [snapshot.id, snapshot]));
    const certificates = [...linkedCertificateSnapshots.values()].flatMap(snapshot => {
        const data = snapshot.data().data || {};
        const status = String(data.status || data.publicationStatus || '').trim().toLowerCase();
        const isParentVisible = ['generated', 'issued', 'published'].includes(status)
            || data.isPublished === true || data.published === true;
        if (snapshot.data().deleted === true || data.deleted === true
            || !isParentVisible || data.isPublished === false || data.published === false
            || String(data.visibility || '').trim().toLowerCase() === 'private'
            || String(data.memberType || '').trim().toLowerCase() !== 'student'
            || !String(data.recipientName || '').trim()) {
            return [];
        }
        const studentIdentifiers = [
            data.studentId,
            data.memberRecordId,
            data.studentRecordId,
            data.memberId
        ].map(value => String(value || '').trim()).filter(Boolean);
        const linkedChild = children.find(child =>
            studentIdentifiers.includes(child.id)
            || (child.admissionNo && studentIdentifiers.includes(child.admissionNo)));
        if (!linkedChild) return [];
        const certificate = { id: snapshot.id, studentId: linkedChild.id };
        [
            'recipientName', 'memberId', 'certificateNumber', 'certificateType',
            'memberType', 'academicYear', 'issueDate', 'description', 'schoolName',
            'schoolAddress', 'principal', 'director', 'primary', 'gold', 'logo', 'status'
        ].forEach(field => {
            const value = data[field];
            if (typeof value === 'string' || typeof value === 'number') {
                certificate[field] = String(value).slice(0, field === 'logo' ? 4096 : field === 'description' ? 1000 : 300);
            }
        });
        return [certificate];
    });
    const summaryFields = {
        attendance: ['studentId', 'memberId', 'status', 'attendanceStatus', 'attendanceDate', 'date', 'day'],
        reportCards: ['reportName', 'title', 'name', 'period', 'academicPeriod', 'term', 'year', 'average', 'percentage', 'averagePercentage', 'grade', 'overallGrade', 'status', 'publicationStatus', 'isPublished', 'published', 'visibility', 'publishedAt', 'publicationDate', 'date'],
        examResults: ['studentId', 'studentName', 'studentAdmissionNo', 'classId', 'className', 'section', 'subjectId', 'subjectName', 'assessmentId', 'assessmentName', 'assessmentType', 'assessmentDate', 'period', 'year', 'maxMarks', 'obtainedMarks', 'percentage', 'remarks', 'status', 'publicationStatus', 'isPublished', 'published', 'publishedAt', 'visibility'],
        assessments: ['title', 'name', 'assessmentName', 'subjectName', 'subject', 'type', 'assessmentType', 'category', 'dueDate', 'deadline', 'date', 'status', 'publicationStatus', 'isPublished', 'published', 'visibility'],
        fees: ['feeName', 'feeType', 'name', 'dueDate', 'paymentDueDate', 'deadline', 'totalFee', 'totalAmount', 'amountDue', 'balance', 'balanceDue', 'amountPaid', 'paidAmount', 'amountCollected', 'status', 'receiptNo', 'receiptNumber', 'receiptId', 'paymentDate', 'paidDate', 'paymentMethod', 'academicYear', 'schoolName']
    };
    const summaryRecords = await Promise.all(Object.entries(summaryFields).map(async ([collectionName, fields]) => {
        const recordsRef = schoolRef.collection(collectionName);
        const [byStudentId, byMemberId, byStudentAdmission, byMemberAdmission, byDocumentId] = await Promise.all([
            recordsRef.where('data.studentId', 'in', studentIds).get(),
            collectionName === 'attendance'
                ? recordsRef.where('data.memberId', 'in', studentIds).get()
                : Promise.resolve({ docs: [] }),
            admissionNumbers.length
                ? recordsRef.where('data.studentId', 'in', admissionNumbers).get()
                : Promise.resolve({ docs: [] }),
            collectionName === 'attendance' && admissionNumbers.length
                ? recordsRef.where('data.memberId', 'in', admissionNumbers).get()
                : Promise.resolve({ docs: [] }),
            recordsRef.where(FieldPath.documentId(), 'in', studentIds).get()
        ]);
        const uniqueRecords = new Map([
            ...byStudentId.docs,
            ...byMemberId.docs,
            ...byStudentAdmission.docs,
            ...byMemberAdmission.docs,
            ...byDocumentId.docs
        ]
            .map(snapshot => [snapshot.id, snapshot]));
        return [collectionName, [...uniqueRecords.values()]
            .filter(snapshot => {
                const data = snapshot.data().data || {};
                if (data.deleted === true || String(data.visibility || '').toLowerCase() === 'private') return false;
                const status = String(data.status || data.publicationStatus || '').trim().toLowerCase();
                if (collectionName === 'reportCards') {
                    return (!status || ['published', 'released'].includes(status))
                        && data.isPublished !== false
                        && data.published !== false;
                }
                if (collectionName === 'examResults') {
                    return ['published', 'released'].includes(status)
                        && data.isPublished !== false
                        && data.published !== false;
                }
                return !['draft', 'archived', 'deleted', 'private'].includes(status);
            })
            .map(snapshot => {
                const data = snapshot.data().data || {};
                const linkedChild = children.find(child => [data.studentId, data.memberId, snapshot.id]
                    .some(identifier => identifier
                        && (String(identifier) === child.id
                            || child.admissionNo && String(identifier) === child.admissionNo)));
                if (!linkedChild) return null;
                const studentId = linkedChild.id;
                const summary = { studentId };
                fields.forEach(field => {
                    const value = data[field];
                    if (value === undefined || value === null) return;
                    if (typeof value?.toDate === 'function') {
                        summary[field] = value.toDate().toISOString();
                    } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
                        summary[field] = value;
                    } else if (Array.isArray(value)) {
                        summary[field] = value.filter(item => typeof item === 'string' || typeof item === 'number')
                            .map(String).join(', ');
                    }
                });
                return summary;
            })
            .filter(record => record && studentIds.includes(record.studentId))];
    }));

    const noticeSnapshot = await schoolRef.collection('notices').get();
    const today = new Date();
    const noticeCards = [];
    noticeSnapshot.docs.forEach(snapshot => {
        const record = snapshot.data().data || {};
        const visibleOnPortal = record.portal === undefined
            || !['no', 'false', '0'].includes(String(record.portal).trim().toLowerCase());
        const status = String(record.status || record.publicationStatus || '').trim().toLowerCase();
        if (snapshot.data().deleted === true || record.deleted === true
            || (status !== 'published' && record.isPublished !== true && record.published !== true)
            || !visibleOnPortal) return;
        const targetParentUid = String(record.targetParentUid || '').trim();
        const targetStudentId = String(record.targetStudentId || '').trim();
        if (targetParentUid || targetStudentId) {
            if (!targetParentUid || !targetStudentId
                || targetParentUid !== request.auth.uid
                || !studentIds.includes(targetStudentId)) return;
        }
        const audienceValue = record.audienceRoles || record.targetRoles
            || record.targetAudience || record.audience || '';
        const audience = (Array.isArray(audienceValue) ? audienceValue : [audienceValue])
            .map(value => String(value).trim().toLowerCase()).join(' ');
        const parentFacing = /\b(parent|parents|family|families|guardian|guardians|school community|general|public|all|everyone)\b/.test(audience);
        if (!targetParentUid && !parentFacing) return;
        const publishDate = record.publishDate?.toDate?.() || record.publishDate;
        if (publishDate && !Number.isNaN(Date.parse(publishDate)) && new Date(publishDate) > today) return;
        const expiry = record.expiryDate || record.expiry || '';
        const expiryDate = expiry?.toDate?.() || expiry;
        if (expiryDate && !Number.isNaN(Date.parse(expiryDate)) && new Date(expiryDate) < today) return;
        noticeCards.push({
            id: snapshot.id,
            title: String(record.title || record.subject || record.name || 'School notice'),
            category: String(record.category || ''),
            audience: String(record.audience || ''),
            studentId: targetStudentId,
            studentName: String(record.targetStudentName
                || children.find(child => child.id === targetStudentId)?.fullName
                || ''),
            priority: String(record.priority || ''),
            publishDate: publishDate && !Number.isNaN(Date.parse(publishDate))
                ? new Date(publishDate).toISOString()
                : '',
            expiryDate: expiryDate && !Number.isNaN(Date.parse(expiryDate))
                ? new Date(expiryDate).toISOString()
                : '',
            contentText: String(record.contentText || record.content || '').slice(0, 5000),
            attachment: String(record.attachment || '').slice(0, 2048)
        });
    });

    return {
        children,
        idCards,
        certificates,
        ...Object.fromEntries(summaryRecords),
        noticeCount: noticeCards.length,
        noticeCards
    };
});

exports.createSchoolUser = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    const temporaryPassword = validateAccountPassword(request.data?.temporaryPassword);
    const caller = await requireSchoolAdmin(request, schoolId);
    if (!(await db.doc(`schools/${schoolId}`).get()).exists) {
        throw new HttpsError('not-found', 'The school has not been provisioned.');
    }
    const allowSchoolAdmin = caller.platformAdmin === true || caller.role === 'schoolAdmin';
    const roleDefinition = await resolveSchoolRole(schoolId, request.data, { allowSchoolAdmin });
    const account = sanitizeAccount(request.data, { allowSchoolAdmin, roleDefinition });
    account.assignedClassIds = await validateAssignedClassIds(schoolId, account.role, account.assignedClassIds);
    const matchingUserId = await db.collection(`schools/${schoolId}/members`).where('userId', '==', account.userId).limit(1).get();
    if (!matchingUserId.empty) throw new HttpsError('already-exists', 'That User ID is already used at this school.');
    if (account.role === 'parent' && ['students', 'parents'].includes(account.memberType)) {
        const linkedStudent = await db.doc(`schools/${schoolId}/students/${account.linkedRecordId}`).get();
        if (!linkedStudent.exists) throw new HttpsError('not-found', 'The linked student record was not found in this school.');
    }
    if (account.role === 'student' && account.memberType === 'students') {
        const linkedStudent = await db.doc(`schools/${schoolId}/students/${account.linkedRecordId}`).get();
        if (!linkedStudent.exists) throw new HttpsError('not-found', 'The linked student record was not found in this school.');
    }

    let createdUser;
    try {
        createdUser = await auth.createUser({
            email: account.email,
            password: temporaryPassword,
            displayName: account.fullName,
            disabled: false
        });
        const member = {
            role: account.role,
            roleId: account.roleId,
            roleLabel: account.roleLabel,
            userMemberType: account.userMemberType,
            userMemberRecordId: account.userMemberRecordId,
            memberType: account.memberType,
            status: 'active',
            fullName: account.fullName,
            userId: account.userId,
            email: account.email,
            phone: account.phone,
            linkedRecordId: account.linkedRecordId || null,
            linkedRecordType: account.linkedRecordType,
            sections: account.sections,
            assignedClassIds: account.assignedClassIds,
            permissions: sanitizePermissions(account.role, request.data?.permissions),
            perms: { view: true },
            notificationPreferences: account.notificationPreferences,
            profile: account.profile,
            photoURL: '',
            mustChangePassword: true,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
        };
        const batch = db.batch();
        batch.set(db.doc(`schools/${schoolId}/members/${createdUser.uid}`), member);
        if (account.role === 'parent' && ['students', 'parents'].includes(account.memberType)) {
            batch.set(db.doc(`schools/${schoolId}/members/${createdUser.uid}/linkedStudents/${account.linkedRecordId}`), {
                studentId: account.linkedRecordId,
                createdAt: FieldValue.serverTimestamp()
            });
        }
        await batch.commit();
    } catch (error) {
        if (createdUser) await auth.deleteUser(createdUser.uid);
        if (error instanceof HttpsError) throw error;
        if (error.code === 'auth/email-already-exists') {
            throw new HttpsError('already-exists', 'That email is already used by a Firebase account.');
        }
        if (['auth/invalid-password', 'auth/password-does-not-meet-requirements'].includes(error.code)) {
            throw new HttpsError('invalid-argument', 'The temporary password does not meet Firebase Authentication requirements.');
        }
        console.error('Unable to create school member account.', error);
        throw new HttpsError('internal', 'Unable to create the account. Check the function logs for details.');
    }
    if (caller.platformAdmin) {
        await writePlatformAdminAudit(request, 'account.created', {
            schoolId,
            targetId: createdUser.uid,
            details: { role: account.role }
        });
    }
    return { uid: createdUser.uid, email: account.email, role: account.role, mustChangePassword: true };
});

exports.updateSchoolUser = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const uid = String(request.data?.uid || '');
    if (!uid) throw new HttpsError('invalid-argument', 'The account UID is required.');
    const memberRef = db.doc(`schools/${schoolId}/members/${uid}`);
    const memberSnapshot = await memberRef.get();
    if (!memberSnapshot.exists) throw new HttpsError('not-found', 'The school account was not found.');
    if (privilegedRoles.has(memberSnapshot.data().role) && !isPlatformAdmin(request)) {
        throw new HttpsError('permission-denied', 'Administrator accounts cannot be changed from this form.');
    }
    const currentMember = memberSnapshot.data();
    const roleDefinition = await resolveSchoolRole(schoolId, {
        role: request.data?.role === undefined ? currentMember.role : request.data.role,
        roleId: request.data?.roleId === undefined ? currentMember.roleId : request.data.roleId,
        memberType: request.data?.memberType === undefined ? currentMember.memberType : request.data.memberType
    });
    const role = roleDefinition.baseRole;
    const userMemberType = validateUserMemberType(
        request.data?.userMemberType === undefined ? currentMember.userMemberType : request.data.userMemberType,
        role
    );
    const userMemberRecordId = String(
        request.data?.userMemberRecordId === undefined ? currentMember.userMemberRecordId || '' : request.data.userMemberRecordId || ''
    ).trim();
    if (userMemberRecordId.length > 120) {
        throw new HttpsError('invalid-argument', 'User member record IDs must be 120 characters or fewer.');
    }
    const fullName = String(request.data?.fullName || '').trim();
    const email = String(request.data?.email || '').trim().toLowerCase();
    const userId = String(request.data?.userId || '').trim().toLowerCase();
    if (!fullName || !email) throw new HttpsError('invalid-argument', 'Name and email are required.');
    if (!userId) throw new HttpsError('invalid-argument', 'A User ID is required.');
    const linkedRecordId = String(request.data?.linkedRecordId || '').trim();
    if (linkedRecordId !== (memberSnapshot.data().linkedRecordId || '')) {
        throw new HttpsError('failed-precondition', 'Linked student, parent, or staff records must be changed through an approved linking workflow.');
    }
    const memberType = ['students', 'teachers', 'staff', 'parents', 'visitors'].includes(request.data?.memberType)
        ? request.data.memberType
        : roleDefinition.memberType;
    const linkedRecordType = ({
        students: 'student',
        teachers: 'teacher',
        staff: 'staff',
        parents: 'parent',
        visitors: 'visitor'
    })[memberType];
    if (linkedRecordId && linkedRecordType !== (currentMember.linkedRecordType || 'staff')) {
        throw new HttpsError('failed-precondition', 'The assigned role is incompatible with this linked record.');
    }
    const permissions = request.data?.permissions === undefined
        ? (role === normalizeRole(currentMember.role) ? currentMember.permissions || buildPermissions(role) : buildPermissions(role))
        : sanitizePermissions(role, request.data.permissions);
    const requestedClassIds = request.data?.assignedClassIds === undefined && role === normalizeRole(currentMember.role)
        ? currentMember.assignedClassIds || []
        : Array.isArray(request.data?.assignedClassIds)
            ? [...new Set(request.data.assignedClassIds.filter(value => typeof value === 'string').map(value => value.trim()).filter(Boolean))]
            : [];
    const assignedClassIds = await validateAssignedClassIds(schoolId, role, requestedClassIds);
    const duplicateUserId = await db.collection(`schools/${schoolId}/members`)
        .where('userId', '==', userId).limit(2).get();
    if (duplicateUserId.docs.some(snapshot => snapshot.id !== uid)) {
        throw new HttpsError('already-exists', 'That User ID is already used at this school.');
    }
    const profile = {
        fullName,
        userId,
        email,
        role,
        roleId: roleDefinition.id,
        roleLabel: roleDefinition.label,
        userMemberType,
        userMemberRecordId,
        memberType,
        permissions,
        assignedClassIds,
        phone: String(request.data?.phone || '').trim(),
        photoURL: String(request.data?.photoURL || ''),
        sections: Array.isArray(request.data?.sections) ? request.data.sections.filter(value => typeof value === 'string').slice(0, 32) : [],
        notificationPreferences: {
            WhatsApp: request.data?.notificationPreferences?.WhatsApp === true,
            SMS: request.data?.notificationPreferences?.SMS === true,
            Email: request.data?.notificationPreferences?.Email === true,
            Push: request.data?.notificationPreferences?.Push === true
        },
        updatedAt: FieldValue.serverTimestamp()
    };
    let authProfileUpdated = false;
    let previousAuthProfile;
    try {
        const authUser = await auth.getUser(uid);
        previousAuthProfile = {
            email: authUser.email,
            displayName: authUser.displayName
        };
        await auth.updateUser(uid, { email, displayName: fullName });
        authProfileUpdated = true;
        const batch = db.batch();
        batch.update(memberRef, profile);
        await batch.commit();
    } catch (error) {
        console.error('Unable to update school member account.', error);
        if (authProfileUpdated) {
            try {
                await auth.updateUser(uid, previousAuthProfile);
            } catch (rollbackError) {
                console.error('Unable to roll back the Firebase Authentication profile after a failed account update.', rollbackError);
                throw new HttpsError('internal', 'The account update was only partially applied. Contact the App Admin to reconcile the account profile.');
            }
        }
        throw new HttpsError('internal', 'Unable to update the account.');
    }
    if (isPlatformAdmin(request)) {
        await writePlatformAdminAudit(request, 'account.updated', {
            schoolId,
            targetId: uid,
            details: { role }
        });
    }
    return { uid };
});

exports.generateSchoolUserPasswordResetLink = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    const caller = await requireSchoolAdmin(request, schoolId);
    const uid = String(request.data?.uid || '');
    if (!uid) throw new HttpsError('invalid-argument', 'The account UID is required.');
    const memberRef = db.doc(`schools/${schoolId}/members/${uid}`);
    const memberSnapshot = await memberRef.get();
    if (!memberSnapshot.exists) throw new HttpsError('not-found', 'The school account was not found.');
    if (privilegedRoles.has(memberSnapshot.data().role) && !caller.platformAdmin) {
        throw new HttpsError('permission-denied', 'Administrator reset links can only be issued by the App Admin.');
    }
    if (memberSnapshot.data().status !== 'active') {
        throw new HttpsError('failed-precondition', 'Activate the account before issuing a password setup link.');
    }
    try {
        const account = await auth.getUser(uid);
        const invitationUrl = await auth.generatePasswordResetLink(account.email);
        return { invitationUrl };
    } catch (error) {
        if (error instanceof HttpsError) throw error;
        console.error('Unable to create a password reset link.', error);
        throw new HttpsError('internal', 'Unable to create a password reset link.');
    }
});

exports.setSchoolUserTemporaryPassword = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    const caller = await requireSchoolAdmin(request, schoolId);
    const uid = String(request.data?.uid || '');
    const temporaryPassword = validateAccountPassword(request.data?.temporaryPassword);
    if (!uid || uid === request.auth.uid) {
        throw new HttpsError('failed-precondition', 'Choose another account to reset.');
    }
    const memberRef = db.doc(`schools/${schoolId}/members/${uid}`);
    const memberSnapshot = await memberRef.get();
    if (!memberSnapshot.exists) throw new HttpsError('not-found', 'The school account was not found.');
    if (memberSnapshot.data().status !== 'active') {
        throw new HttpsError('failed-precondition', 'Activate the account before setting a temporary password.');
    }
    if (privilegedRoles.has(memberSnapshot.data().role) && !caller.platformAdmin) {
        throw new HttpsError('permission-denied', 'Administrator passwords can only be reset by the App Admin.');
    }

    try {
        await auth.updateUser(uid, { password: temporaryPassword });
        await auth.revokeRefreshTokens(uid);
        const batch = db.batch();
        batch.update(memberRef, {
            mustChangePassword: true,
            updatedAt: FieldValue.serverTimestamp()
        });
        await batch.commit();
    } catch (error) {
        if (error instanceof HttpsError) throw error;
        if (['auth/invalid-password', 'auth/password-does-not-meet-requirements'].includes(error.code)) {
            throw new HttpsError('invalid-argument', 'The temporary password does not meet Firebase Authentication requirements.');
        }
        if (error.code === 'auth/user-not-found') throw new HttpsError('not-found', 'The Firebase account was not found.');
        console.error('Unable to set a temporary password for a school account.', error);
        throw new HttpsError('internal', 'Unable to set the temporary password. Check the function logs for details.');
    }
    return { uid, mustChangePassword: true };
});

exports.completeOwnPasswordChange = onCall(async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in before changing your password.');
    const schoolId = validateSchoolId(request.data?.schoolId);
    const password = validatePermanentPassword(request.data?.password);
    const authTime = Number(request.auth.token.auth_time);
    if (!Number.isFinite(authTime) || Date.now() / 1000 - authTime > 300) {
        throw new HttpsError('failed-precondition', 'Your sign-in has expired. Sign in again before changing your password.');
    }

    const schoolSnapshot = await db.doc(`schools/${schoolId}`).get();
    const memberRef = db.doc(`schools/${schoolId}/members/${request.auth.uid}`);
    const memberSnapshot = await memberRef.get();
    if (!schoolSnapshot.exists || schoolSnapshot.data()?.status !== 'active'
        || !memberSnapshot.exists || memberSnapshot.data()?.status !== 'active') {
        throw new HttpsError('permission-denied', 'An active school account is required.');
    }

    try {
        await auth.updateUser(request.auth.uid, { password });
        const batch = db.batch();
        batch.update(memberRef, {
            mustChangePassword: false,
            passwordChangedAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
        });
        await batch.commit();
    } catch (error) {
        if (error instanceof HttpsError) throw error;
        console.error('Unable to complete a school account password change.', error);
        throw new HttpsError('internal', 'The password could not be changed. Please try again.');
    }
    return { success: true };
});

exports.setSchoolUserStatus = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const uid = String(request.data?.uid || '');
    const status = request.data?.status;
    if (!uid || typeof status !== 'boolean') throw new HttpsError('invalid-argument', 'Account ID and active status are required.');
    if (uid === request.auth.uid) throw new HttpsError('failed-precondition', 'You cannot deactivate your own account.');
    const memberRef = db.doc(`schools/${schoolId}/members/${uid}`);
    const memberSnapshot = await memberRef.get();
    if (!memberSnapshot.exists || (privilegedRoles.has(memberSnapshot.data().role) && !isPlatformAdmin(request))) {
        throw new HttpsError('permission-denied', 'This account cannot be changed from this form.');
    }
    if (privilegedRoles.has(memberSnapshot.data().role) && status === false) {
        const activeAdmins = await db.collection(`schools/${schoolId}/members`)
            .where('role', 'in', Array.from(privilegedRoles))
            .where('status', '==', 'active')
            .get();
        if (activeAdmins.docs.filter(admin => admin.id !== uid).length === 0) {
            throw new HttpsError('failed-precondition', 'A school must retain at least one active administrator.');
        }
    }
    const batch = db.batch();
    batch.update(memberRef, { status: status ? 'active' : 'disabled', updatedAt: FieldValue.serverTimestamp() });
    await batch.commit();
    if (isPlatformAdmin(request)) {
        await writePlatformAdminAudit(request, `account.${status ? 'activated' : 'suspended'}`, {
            schoolId,
            targetId: uid
        });
    }
    return { uid, status };
});

exports.deleteSchoolUser = onCall(async request => {
    const schoolId = validateSchoolId(request.data?.schoolId);
    await requireSchoolAdmin(request, schoolId);
    const uid = String(request.data?.uid || '');
    if (!uid || uid === request.auth.uid) throw new HttpsError('failed-precondition', 'Choose another account to delete.');
    const memberRef = db.doc(`schools/${schoolId}/members/${uid}`);
    const memberSnapshot = await memberRef.get();
    if (!memberSnapshot.exists || (privilegedRoles.has(memberSnapshot.data().role) && !isPlatformAdmin(request))) {
        throw new HttpsError('permission-denied', 'This account cannot be deleted from this form.');
    }
    if (privilegedRoles.has(memberSnapshot.data().role)) {
        const activeAdmins = await db.collection(`schools/${schoolId}/members`)
            .where('role', 'in', Array.from(privilegedRoles))
            .where('status', '==', 'active')
            .get();
        if (activeAdmins.docs.filter(admin => admin.id !== uid).length === 0) {
            throw new HttpsError('failed-precondition', 'A school must retain at least one active administrator.');
        }
    }
    const [linkedStudents, pushTokens, notifications] = await Promise.all([
        memberRef.collection('linkedStudents').get(),
        memberRef.collection('pushTokens').get(),
        memberRef.collection('notifications').get()
    ]);
    const subcollectionRefs = [
        ...linkedStudents.docs,
        ...pushTokens.docs,
        ...notifications.docs
    ].map(snapshot => snapshot.ref);
    for (let index = 0; index < subcollectionRefs.length; index += 400) {
        const cleanupBatch = db.batch();
        subcollectionRefs.slice(index, index + 400).forEach(reference => cleanupBatch.delete(reference));
        await cleanupBatch.commit();
    }
    const batch = db.batch();
    batch.delete(memberRef);
    await batch.commit();
    if (isPlatformAdmin(request)) {
        await writePlatformAdminAudit(request, 'account.deleted', {
            schoolId,
            targetId: uid,
            details: { role: memberSnapshot.data().role }
        });
    }
    return { uid };
});

function pushTokenId(token) {
    return createHash('sha256').update(token).digest('hex');
}

async function requireActiveSchoolMember(schoolId, uid) {
    const [schoolSnapshot, memberSnapshot] = await Promise.all([
        db.doc(`schools/${schoolId}`).get(),
        db.doc(`schools/${schoolId}/members/${uid}`).get()
    ]);
    if (!schoolSnapshot.exists || schoolSnapshot.data()?.status !== 'active'
        || !memberSnapshot.exists || memberSnapshot.data()?.status !== 'active') {
        throw new HttpsError('permission-denied', 'An active school account is required.');
    }
}

function validatePushToken(value) {
    const token = typeof value === 'string' ? value.trim() : '';
    if (token.length < 30 || token.length > 4096 || /[\u0000-\u001f\u007f]/.test(token)) {
        throw new HttpsError('invalid-argument', 'A valid browser notification token is required.');
    }
    return token;
}

exports.savePushToken = onCall(async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to enable notifications.');
    const schoolId = validateSchoolId(request.data?.schoolId);
    const token = validatePushToken(request.data?.token);
    const uid = request.auth.uid;
    await requireActiveSchoolMember(schoolId, uid);
    const tokenRef = db.doc(`schools/${schoolId}/members/${uid}/pushTokens/${pushTokenId(token)}`);
    await tokenRef.set({
        schoolId,
        uid,
        token,
        enabled: true,
        updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return { success: true };
});

exports.removePushToken = onCall(async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to manage notifications.');
    const schoolId = validateSchoolId(request.data?.schoolId);
    const token = validatePushToken(request.data?.token);
    const uid = request.auth.uid;
    await requireActiveSchoolMember(schoolId, uid);
    await db.doc(`schools/${schoolId}/members/${uid}/pushTokens/${pushTokenId(token)}`).delete();
    return { success: true };
});

const allSchoolRoles = [
    'schoolAdmin', 'superAdmin', 'director', 'headTeacher', 'deputyHeadTeacher',
    'teacher', 'bursar', 'librarian', 'hrOfficer', 'storeManager', 'parent', 'student'
];

async function activeMembersForRoles(schoolId, roles) {
    const uniqueRoles = [...new Set(roles)];
    if (!uniqueRoles.length) return [];
    const snapshots = await Promise.all(
        Array.from({ length: Math.ceil(uniqueRoles.length / 30) }, (_, index) =>
            db.collection(`schools/${schoolId}/members`)
                .where('role', 'in', uniqueRoles.slice(index * 30, index * 30 + 30))
                .get()
        )
    );
    return snapshots.flatMap(snapshot => snapshot.docs)
        .filter(member => member.data().status === 'active')
        .map(member => ({ uid: member.id, ...member.data() }));
}

async function membersLinkedToStudents(schoolId, studentIds) {
    const ids = [...new Set(studentIds.filter(Boolean).map(String))];
    if (!ids.length) return [];
    const linkedStudentSet = new Set(ids);
    const [studentMemberSnapshots, linkedParents] = await Promise.all([
        Promise.all(Array.from({ length: Math.ceil(ids.length / 30) }, (_, index) =>
            db.collection(`schools/${schoolId}/members`)
                .where('linkedRecordId', 'in', ids.slice(index * 30, index * 30 + 30))
                .get()
        )),
        Promise.all(Array.from({ length: Math.ceil(ids.length / 30) }, (_, index) =>
            db.collectionGroup('linkedStudents')
                .where('studentId', 'in', ids.slice(index * 30, index * 30 + 30))
                .get()
        ))
    ]);
    const recipients = studentMemberSnapshots.flatMap(snapshot => snapshot.docs)
        .filter(member => member.data().status === 'active'
            && member.data().role === 'student'
            && member.data().linkedRecordType === 'student'
            && linkedStudentSet.has(String(member.data().linkedRecordId)))
        .map(member => member.uid);
    const parentUids = new Set();
    linkedParents.flatMap(snapshot => snapshot.docs).forEach(link => {
        const path = link.ref.path.split('/');
        if (path.length === 6 && path[0] === 'schools' && path[1] === schoolId
            && path[2] === 'members' && path[4] === 'linkedStudents'
            && linkedStudentSet.has(String(link.data().studentId || link.id))) {
            parentUids.add(path[3]);
        }
    });
    const parentSnapshots = await Promise.all(Array.from(
        { length: Math.ceil(parentUids.size / 30) },
        (_, index) => db.collection(`schools/${schoolId}/members`)
            .where(FieldPath.documentId(), 'in', [...parentUids].slice(index * 30, index * 30 + 30))
            .get()
    ));
    parentSnapshots.flatMap(snapshot => snapshot.docs)
        .filter(member => member.data().status === 'active' && member.data().role === 'parent')
        .forEach(member => recipients.push(member.id));
    return [...new Set(recipients)];
}

async function studentIdsInClasses(schoolId, classIds, section) {
    const records = await Promise.all([...new Set(classIds.filter(Boolean).map(String))].map(classId =>
        db.collection(`schools/${schoolId}/students`).where('data.classId', '==', classId).get()
    ));
    return records.flatMap(snapshot => snapshot.docs
        .filter(record => !section || !record.data().data?.section || String(record.data().data.section) === section)
        .map(record => record.id));
}

async function resolveClassNames(schoolId, classNames) {
    const names = [...new Set(classNames.filter(Boolean).map(value => String(value).trim()).filter(Boolean))];
    if (!names.length) return [];
    const snapshots = await Promise.all(names.flatMap(name => [
        db.collection(`schools/${schoolId}/classes`).where('data.name', '==', name).get(),
        db.collection(`schools/${schoolId}/classes`).where('data.className', '==', name).get()
    ]));
    return [...new Set(snapshots.flatMap(snapshot => snapshot.docs.map(record => record.id)))];
}

async function studentIdsInClassNames(schoolId, classNames, section) {
    const names = [...new Set(classNames.filter(Boolean).map(value => String(value).trim()).filter(Boolean))];
    const snapshots = await Promise.all(names.flatMap(name => [
        db.collection(`schools/${schoolId}/students`).where('data.className', '==', name).get(),
        db.collection(`schools/${schoolId}/students`).where('data.class', '==', name).get()
    ]));
    return snapshots.flatMap(snapshot => snapshot.docs
        .filter(record => !section || !record.data().data?.section || String(record.data().data.section) === section)
        .map(record => record.id));
}

async function resolvePushRecipients(schoolId, {
    roles = [],
    classIds = [],
    classNames = [],
    section = '',
    studentIds = []
} = {}) {
    const resolvedClassIds = [...new Set([
        ...classIds,
        ...(classNames.length ? await resolveClassNames(schoolId, classNames) : [])
    ])];
    const classMembers = resolvedClassIds.length
        ? (await Promise.all(resolvedClassIds.map(classId =>
            db.collection(`schools/${schoolId}/members`)
                .where('assignedClassIds', 'array-contains', classId)
                .get()
        ))).flatMap(snapshot => snapshot.docs)
            .filter(member => member.data().status === 'active'
                && ['teacher', 'deputyHeadTeacher'].includes(member.data().role))
            .map(member => ({ uid: member.id, ...member.data() }))
        : [];
    const students = [...new Set([
        ...studentIds,
        ...(resolvedClassIds.length ? await studentIdsInClasses(schoolId, resolvedClassIds, section) : []),
        ...(classNames.length ? await studentIdsInClassNames(schoolId, classNames, section) : [])
    ])];
    const [roleMembers, linkedMemberIds] = await Promise.all([
        activeMembersForRoles(schoolId, roles),
        students.length ? membersLinkedToStudents(schoolId, students) : Promise.resolve([])
    ]);
    const teachingMemberIds = classMembers
        .filter(member => (member.assignedClassIds || []).some(classId => resolvedClassIds.includes(classId)))
        .map(member => member.uid);
    return [...new Set([
        ...roleMembers.map(member => member.uid),
        ...linkedMemberIds,
        ...teachingMemberIds
    ])];
}

async function sendSchoolPush(schoolId, recipientUids, notification, route, excludedUid) {
    const uids = new Set(recipientUids.filter(uid => uid && uid !== excludedUid));
    if (!uids.size) return;
    const uidList = [...uids];
    await Promise.all(uidList.map(uid => {
        const notificationId = createHash('sha256')
            .update(`${notification.eventId}:${uid}`)
            .digest('hex');
        const notificationRef = db.doc(`schools/${schoolId}/members/${uid}/notifications/${notificationId}`);
        return db.runTransaction(async transaction => {
            const existing = await transaction.get(notificationRef);
            if (existing.exists) return;
            transaction.create(notificationRef, {
                title: notification.title,
                body: notification.body,
                route,
                read: false,
                createdAt: FieldValue.serverTimestamp()
            });
        });
    }));
    const tokenSnapshots = await Promise.all(Array.from({ length: Math.ceil(uidList.length / 30) }, (_, index) =>
        db.collectionGroup('pushTokens')
            .where('schoolId', '==', schoolId)
            .where('uid', 'in', uidList.slice(index * 30, index * 30 + 30))
            .get()
    ));
    const targets = tokenSnapshots.flatMap(snapshot => snapshot.docs)
        .filter(snapshot => snapshot.data().enabled !== false)
        .map(snapshot => ({ ref: snapshot.ref, token: snapshot.data().token }))
        .filter(target => typeof target.token === 'string' && target.token.length >= 30);

    for (let index = 0; index < targets.length; index += 500) {
        const batch = targets.slice(index, index + 500);
        const result = await messaging.sendEachForMulticast({
            tokens: batch.map(target => target.token),
            data: {
                title: notification.title,
                body: notification.body,
                url: `/?schoolId=${encodeURIComponent(schoolId)}&openSection=${encodeURIComponent(route)}`
            },
            webpush: { headers: { TTL: '86400' } }
        });
        const invalidTokens = [];
        result.responses.forEach((response, responseIndex) => {
            if (response.success) return;
            const code = response.error?.code || 'unknown';
            if (code === 'messaging/invalid-registration-token'
                || code === 'messaging/registration-token-not-registered') {
                invalidTokens.push(batch[responseIndex].ref.delete());
            } else {
                console.error('Unable to deliver a school push notification.', {
                    schoolId,
                    code
                });
            }
        });
        await Promise.all(invalidTokens);
    }
}

function recordBusinessData(snapshot) {
    const wrapper = snapshot?.data() || {};
    return wrapper.data && typeof wrapper.data === 'object' ? wrapper.data : wrapper;
}

function isPublishedRecord(data) {
    const status = String(data.status || data.publicationStatus || data.resultStatus || '').trim().toLowerCase();
    return data.isPublished === true || ['published', 'released'].includes(status);
}

const parentNotificationRoutes = {
    students: 'Students',
    attendance: 'Attendance',
    assessments: 'Assignments',
    reportCards: 'Report Cards',
    examResults: 'Report Cards',
    fees: 'Fees',
    feeInvoices: 'Fees',
    timetables: 'Timetables',
    studyMaterials: 'Study Materials',
    certificates: 'Documents',
    idCards: 'Documents',
    healthRecords: 'Students',
    libraryLoans: 'Students',
    disciplineCases: 'Students',
    transcripts: 'Documents',
    unebExams: 'Report Cards'
};

async function parentRecipientsForStudents(schoolId, studentIds) {
    const ids = [...new Set(studentIds.filter(Boolean).map(String))];
    if (!ids.length) return [];
    const linkSnapshots = await Promise.all(Array.from({ length: Math.ceil(ids.length / 30) }, (_, index) =>
        db.collectionGroup('linkedStudents')
            .where('studentId', 'in', ids.slice(index * 30, index * 30 + 30))
            .get()
    ));
    const parentUids = new Set();
    linkSnapshots.flatMap(snapshot => snapshot.docs).forEach(link => {
        const path = link.ref.path.split('/');
        if (path.length === 6 && path[0] === 'schools' && path[1] === schoolId
            && path[2] === 'members' && path[4] === 'linkedStudents'
            && ids.includes(String(link.data().studentId || link.id))) {
            parentUids.add(path[3]);
        }
    });
    const parentSnapshots = await Promise.all(Array.from(
        { length: Math.ceil(parentUids.size / 30) },
        (_, index) => db.collection(`schools/${schoolId}/members`)
            .where(FieldPath.documentId(), 'in', [...parentUids].slice(index * 30, index * 30 + 30))
            .get()
    ));
    return parentSnapshots.flatMap(snapshot => snapshot.docs)
        .filter(member => member.data().status === 'active' && member.data().role === 'parent')
        .map(member => member.id);
}

async function linkedStudentsForNotification(schoolId, collectionName, recordId, record) {
    const identifiers = [
        collectionName === 'students' ? recordId : '',
        record.studentId, record.studentID, record.studentRecordId, record.student_id,
        record.linkedStudentId, record.linkedRecordId, record.linkedChildId,
        record.childId, record.childID, record.learnerId, record.memberId,
        record.studentAdmissionNo, record.admissionNo, record.admissionNumber,
        record.student && typeof record.student === 'object'
            ? record.student.id || record.student.studentId || record.student.studentID
                || record.student.admissionNo || record.student.admissionNumber
            : ''
    ].filter(Boolean).map(String);
    const studentIds = new Set();
    const uniqueIdentifiers = [...new Set(identifiers)];
    const directStudentSnapshots = await Promise.all(uniqueIdentifiers.map(identifier =>
        db.doc(`schools/${schoolId}/students/${identifier}`).get()
    ));
    const unresolvedIdentifiers = [];
    directStudentSnapshots.forEach((student, index) => {
        if (student.exists) studentIds.add(student.id);
        else unresolvedIdentifiers.push(uniqueIdentifiers[index]);
    });
    for (let index = 0; index < unresolvedIdentifiers.length; index += 30) {
        const admissionNumbers = unresolvedIdentifiers.slice(index, index + 30);
        const [byAdmissionNo, byAdmissionNumber] = await Promise.all([
            db.collection(`schools/${schoolId}/students`).where('data.admissionNo', 'in', admissionNumbers).get(),
            db.collection(`schools/${schoolId}/students`).where('data.admissionNumber', 'in', admissionNumbers).get()
        ]);
        [...byAdmissionNo.docs, ...byAdmissionNumber.docs].forEach(item => studentIds.add(item.id));
    }
    const classIds = [record.classId || record.classID].filter(Boolean).map(String);
    const classNames = [record.className || record.class || record.studentClass].filter(Boolean).map(String);
    const [byClassId, byClassName] = await Promise.all([
        classIds.length ? studentIdsInClasses(schoolId, classIds, String(record.section || '')) : [],
        classNames.length ? studentIdsInClassNames(schoolId, classNames, String(record.section || '')) : []
    ]);
    [...byClassId, ...byClassName].forEach(id => studentIds.add(id));
    return [...studentIds];
}

async function dispatchSchoolNotification(event, collectionName) {
    if (!event.data?.after.exists) return;
    const { schoolId } = event.params;
    const current = recordBusinessData(event.data.after);
    const previous = event.data.before.exists ? recordBusinessData(event.data.before) : {};
    if (current.deleted === true || current.archived === true) return;
    const classIds = [current.classId || current.classID].filter(Boolean).map(String);
    let recipients;
    let notification;
    let route;

    if (collectionName === 'notices') {
        if (!isPublishedRecord(current) || isPublishedRecord(previous)
            || !['yes', 'true', '1'].includes(String(current.sendPush || '').trim().toLowerCase())) return;
        const targetParentUid = String(current.targetParentUid || '').trim();
        const targetStudentId = String(current.targetStudentId || '').trim();
        if (targetParentUid || targetStudentId) {
            if (!targetParentUid || !targetStudentId) return;
            const parentRef = db.doc(`schools/${schoolId}/members/${targetParentUid}`);
            const [parent, link] = await Promise.all([
                parentRef.get(),
                parentRef.collection('linkedStudents').doc(targetStudentId).get()
            ]);
            if (!parent.exists || parent.data().status !== 'active' || parent.data().role !== 'parent' || !link.exists) return;
            recipients = [targetParentUid];
        } else {
            const rawAudience = current.audience || current.targetAudience || 'all';
            const audience = (Array.isArray(rawAudience) ? rawAudience : String(rawAudience).split(/[,&/]+/))
                .map(value => String(value).trim().toLowerCase());
            const audienceText = audience.join(' ');
            const roles = audienceText.includes('all') || audienceText.includes('general') || !audienceText
                ? allSchoolRoles
                : [
                    ...(audienceText.includes('parent') || audienceText.includes('school community') ? ['parent'] : []),
                    ...(audienceText.includes('student') || audienceText.includes('school community') ? ['student'] : []),
                    ...(audienceText.includes('staff') || audienceText.includes('teacher') || audienceText.includes('school community')
                        ? allSchoolRoles.filter(role => !['parent', 'student'].includes(role))
                        : [])
                ];
            recipients = await resolvePushRecipients(schoolId, { roles });
        }
        notification = { title: 'New school notice', body: 'A new school notice is available.' };
        route = 'Notice Board';
    } else if (collectionName === 'attendance') {
        const status = String(current.status || current.attendanceStatus || '').trim().toLowerCase();
        const previousStatus = String(previous.status || previous.attendanceStatus || '').trim().toLowerCase();
        if (!['absent', 'late', 'tardy'].includes(status) || status === previousStatus) return;
        const linkedStudentIds = await linkedStudentsForNotification(
            schoolId,
            collectionName,
            event.params.recordId,
            current
        );
        if (!linkedStudentIds.length) return;
        recipients = await resolvePushRecipients(schoolId, { studentIds: linkedStudentIds });
        notification = { title: 'Attendance update', body: 'An attendance update is ready to review.' };
        route = 'Attendance';
    } else if (collectionName === 'assessments' || collectionName === 'reportCards' || collectionName === 'examResults') {
        const classNames = [current.className || current.class || current.studentClass].filter(Boolean).map(String);
        if (!isPublishedRecord(current)) return;
        const linkedStudentIds = await linkedStudentsForNotification(
            schoolId,
            collectionName,
            event.params.recordId,
            current
        );
        if (!classIds.length && !classNames.length && !linkedStudentIds.length) return;
        recipients = await resolvePushRecipients(schoolId, {
            classIds,
            classNames,
            section: String(current.section || '').trim(),
            studentIds: linkedStudentIds
        });
        notification = collectionName === 'assessments'
            ? { title: 'New assignment or assessment', body: 'A new school assignment or assessment is available.' }
            : { title: 'Results published', body: 'New school results are available.' };
        route = collectionName === 'assessments' ? 'Assignments' : 'Report Cards';
    } else if (Object.hasOwn(parentNotificationRoutes, collectionName)) {
        const linkedStudentIds = await linkedStudentsForNotification(
            schoolId,
            collectionName,
            event.params.recordId,
            current
        );
        recipients = await parentRecipientsForStudents(schoolId, linkedStudentIds);
        if (!recipients.length) return;
        notification = {
            title: `${collectionName === 'students' ? 'Student profile' : collectionName.replace(/([A-Z])/g, ' $1')} updated`,
            body: `A linked student ${collectionName === 'students' ? 'profile' : 'record'} has been updated.`
        };
        route = parentNotificationRoutes[collectionName];
    } else {
        return;
    }

    notification.eventId = event.id;
    await sendSchoolPush(schoolId, recipients, notification, route, event.data.after.data()?.updatedBy);
}

exports.notifyPublishedSchoolNotices = onDocumentWritten(
    'schools/{schoolId}/notices/{recordId}',
    event => dispatchSchoolNotification(event, 'notices')
);

exports.notifyAttendanceUpdates = onDocumentWritten(
    'schools/{schoolId}/attendance/{recordId}',
    event => dispatchSchoolNotification(event, 'attendance')
);

exports.notifyPublishedAssessments = onDocumentWritten(
    'schools/{schoolId}/assessments/{recordId}',
    event => dispatchSchoolNotification(event, 'assessments')
);

exports.notifyPublishedResults = onDocumentWritten(
    'schools/{schoolId}/reportCards/{recordId}',
    event => dispatchSchoolNotification(event, 'reportCards')
);

exports.notifyPublishedExamResults = onDocumentWritten(
    'schools/{schoolId}/examResults/{recordId}',
    event => dispatchSchoolNotification(event, 'examResults')
);

for (const collectionName of Object.keys(parentNotificationRoutes)
    .filter(name => !['attendance', 'assessments', 'reportCards', 'examResults'].includes(name))) {
    const functionName = `notifyParent${collectionName[0].toUpperCase()}${collectionName.slice(1)}Updates`;
    exports[functionName] = onDocumentWritten(
        `schools/{schoolId}/${collectionName}/{recordId}`,
        event => dispatchSchoolNotification(event, collectionName)
    );
}

exports.startScheduledFirestoreExport = onSchedule({
    schedule: '0 2 * * *',
    timeZone: 'Africa/Kampala',
    region: 'us-central1',
    timeoutSeconds: 540,
    maxInstances: 1
}, async event => {
    const bucketName = String(process.env.FIRESTORE_BACKUP_BUCKET || '').trim();
    if (!/^[a-z0-9][a-z0-9._-]{1,220}[a-z0-9]$/.test(bucketName)) {
        throw new Error('Set FIRESTORE_BACKUP_BUCKET to a valid Cloud Storage bucket before enabling scheduled exports.');
    }
    const projectId = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT;
    if (!projectId) throw new Error('The Google Cloud project ID is unavailable.');

    const scheduleDate = new Date(event.scheduleTime || Date.now());
    const backupId = scheduleDate.toISOString().replace(/[-:.]/g, '');
    const outputUriPrefix = `gs://${bucketName}/firestore-exports/${backupId}`;
    const backupRef = db.doc(`platformBackupJobs/${backupId}`);
    const reserved = await db.runTransaction(async transaction => {
        const existing = await transaction.get(backupRef);
        if (existing.exists && existing.data().status !== 'failed') return false;
        transaction.set(backupRef, {
            status: 'starting',
            outputUriPrefix,
            scheduleTime: scheduleDate.toISOString(),
            requestedAt: FieldValue.serverTimestamp()
        });
        return true;
    });
    if (!reserved) return;

    try {
        const client = await backupAuth.getClient();
        const response = await client.request({
            url: `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default):exportDocuments`,
            method: 'POST',
            data: { outputUriPrefix }
        });
        const operationName = response.data?.name;
        if (!operationName) throw new Error('Firestore did not return an export operation name.');
        await backupRef.update({
            status: 'running',
            operationName,
            startedAt: FieldValue.serverTimestamp()
        });
    } catch (error) {
        await backupRef.update({
            status: 'failed',
            errorCode: String(error.code || 'export-start-failed'),
            errorMessage: String(error.message || 'Unable to start Firestore export.').slice(0, 500),
            finishedAt: FieldValue.serverTimestamp()
        });
        throw error;
    }
});

exports.reconcileFirestoreExports = onSchedule({
    schedule: 'every 60 minutes',
    timeZone: 'Africa/Kampala',
    region: 'us-central1',
    timeoutSeconds: 540,
    maxInstances: 1
}, async () => {
    const projectId = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT;
    if (!projectId) throw new Error('The Google Cloud project ID is unavailable.');
    const jobs = await db.collection('platformBackupJobs')
        .where('status', '==', 'running')
        .limit(50)
        .get();
    const client = await backupAuth.getClient();

    for (const job of jobs.docs) {
        const operationName = job.data().operationName;
        if (!operationName) continue;
        try {
            const response = await client.request({
                url: `https://firestore.googleapis.com/v1/${operationName}`,
                method: 'GET'
            });
            const operation = response.data;
            if (!operation.done) continue;
            if (operation.error) {
                await job.ref.update({
                    status: 'failed',
                    errorCode: String(operation.error.code || 'export-failed'),
                    errorMessage: String(operation.error.message || 'Firestore export failed.').slice(0, 500),
                    finishedAt: FieldValue.serverTimestamp()
                });
            } else {
                await job.ref.update({
                    status: 'completed',
                    completedAt: FieldValue.serverTimestamp()
                });
            }
        } catch (error) {
            console.error(`Unable to check Firestore export ${job.id}.`, error);
        }
    }
});

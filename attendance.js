function createAttendanceModule(category, schoolProfile = {}) {
    const reportSchoolName=String(schoolProfile.schoolName||schoolProfile.name||'School').trim()||'School';
    const rawSchoolLogo=String(schoolProfile.logoURL||schoolProfile.logoUrl||localStorage.getItem('school_logo')||'').trim();
    let reportSchoolLogo='';
    if(/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(rawSchoolLogo)||/^data:image\/svg\+xml(?:;charset=[^;,]+)?,/i.test(rawSchoolLogo)){
        reportSchoolLogo=rawSchoolLogo;
    }else if(rawSchoolLogo){
        try{
            const logoUrl=new URL(rawSchoolLogo,window.location.href);
            if(logoUrl.protocol==='https:'||logoUrl.origin===window.location.origin)reportSchoolLogo=logoUrl.href;
        }catch(error){
            console.warn('The school logo URL could not be used in the attendance report.',error);
        }
    }
    const sec=document.createElement('section');sec.className='module attendance-module';sec.id='attendanceModule';
    sec.innerHTML=`<div class="attendance-header"><div class="attendance-brand"><div class="attendance-brand-icon"><i class="fas fa-calendar-check"></i></div><div><h2>School Attendance</h2><p>Students • Teachers • Staff • Daily Attendance Management</p></div></div><button class="attendance-btn attendance-btn-primary" type="button" data-att-new><i class="fas fa-plus"></i> New Attendance</button></div><div class="attendance-stats"><div class="attendance-stat"><div class="attendance-stat-icon"><i class="fas fa-users"></i></div><div class="attendance-stat-value" data-att-stat="people">0</div><div class="attendance-stat-label">Total Members</div></div><div class="attendance-stat"><div class="attendance-stat-icon"><i class="fas fa-check"></i></div><div class="attendance-stat-value" data-att-stat="present">0</div><div class="attendance-stat-label">Present Today</div></div><div class="attendance-stat"><div class="attendance-stat-icon"><i class="fas fa-xmark"></i></div><div class="attendance-stat-value" data-att-stat="absent">0</div><div class="attendance-stat-label">Absent Today</div></div><div class="attendance-stat"><div class="attendance-stat-icon"><i class="fas fa-clock"></i></div><div class="attendance-stat-value" data-att-stat="late">0</div><div class="attendance-stat-label">Late Today</div></div><div class="attendance-stat"><div class="attendance-stat-icon"><i class="fas fa-percent"></i></div><div class="attendance-stat-value" data-att-stat="rate">0%</div><div class="attendance-stat-label">Attendance Rate</div></div></div><div class="attendance-panel attendance-editor" data-att-editor><div class="attendance-heading"><div class="attendance-heading-left"><div class="attendance-section-icon"><i class="fas fa-check"></i></div><div><h3>Attendance Entry</h3><p class="attendance-subtitle">Create and record daily attendance</p></div></div><div><span class="library-badge" data-att-editing>New Attendance</span> <button class="attendance-btn attendance-btn-light" type="button" data-att-close>Close</button></div></div><div class="attendance-fields"><div class="attendance-field"><label>Attendance Date *</label><input name="date" type="date" data-att-field></div><div class="attendance-field"><label>Academic Year</label><select name="academicYear" data-att-field><option>2026/27</option><option>2025/26</option><option>2027/28</option></select></div><div class="attendance-field"><label>Academic Period</label><select name="period" data-att-field><option>Term 1</option><option>Term 2</option><option>Term 3</option><option>Semester 1</option><option>Semester 2</option></select></div><div class="attendance-field"><label>Member Type</label><select name="memberType" data-att-field><option>Students</option><option>Teachers</option><option>Staff</option><option>All Members</option></select></div><div class="attendance-field"><label>Class / Department</label><select name="classDepartment" data-att-field><option>Grade 1</option><option>Grade 2</option><option>Grade 3</option><option>Grade 4</option><option>Grade 5</option><option>Grade 6</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option><option>Teaching Staff</option><option>Administration</option><option>Support Staff</option></select></div><div class="attendance-field"><label>Section</label><select name="section" data-att-field><option>A</option><option>B</option><option>C</option><option>D</option><option>General</option></select></div><div class="attendance-field"><label>Subject / Period</label><input name="subject" placeholder="e.g. Mathematics" data-att-field></div><div class="attendance-field"><label>Teacher / Attendance Officer</label><input name="teacher" placeholder="Teacher name" data-att-field></div></div><div class="attendance-mark-panel"><div class="attendance-mark-header"><div><h3>Mark Attendance</h3><p>Select Present, Absent, Late or Excused for each member.</p></div><div class="attendance-mark-actions"><button class="attendance-btn attendance-btn-green" type="button" data-att-all="Present">✓ All Present</button><button class="attendance-btn attendance-btn-red" type="button" data-att-all="Absent">✕ All Absent</button><button class="attendance-btn attendance-btn-orange" type="button" data-att-all="Late">⏰ All Late</button></div></div><div class="attendance-member-list" data-att-members></div><div class="attendance-summary"><div class="attendance-summary-box attendance-summary-present"><strong data-att-count="Present">0</strong><span>Present</span></div><div class="attendance-summary-box attendance-summary-absent"><strong data-att-count="Absent">0</strong><span>Absent</span></div><div class="attendance-summary-box attendance-summary-late"><strong data-att-count="Late">0</strong><span>Late</span></div><div class="attendance-summary-box attendance-summary-excused"><strong data-att-count="Excused">0</strong><span>Excused</span></div></div></div><div class="attendance-form-actions"><button class="attendance-btn attendance-btn-light" type="button" data-att-reset>Reset</button><button class="attendance-btn attendance-btn-primary" type="button" data-att-save><i class="fas fa-save"></i> Save Attendance</button></div></div><div class="attendance-panel attendance-records"><div class="attendance-records-heading"><div class="attendance-record-title"><div class="attendance-section-icon"><i class="fas fa-clipboard-list"></i></div><div><h3>Attendance Records</h3><p class="attendance-subtitle">Daily attendance history and member records</p></div></div><div class="attendance-tools"><input class="attendance-search" type="search" placeholder="Search member, class, section..." data-att-search><select class="attendance-search" data-att-status><option value="">All Status</option><option>Present</option><option>Absent</option><option>Late</option><option>Excused</option></select><button class="attendance-btn attendance-btn-light" type="button" data-att-print><i class="fas fa-print"></i> Print</button><button class="attendance-btn attendance-btn-light" type="button" data-att-export><i class="fas fa-download"></i> CSV</button></div></div><div class="attendance-table-wrap"><table class="attendance-table"><thead><tr><th>#</th><th>Member</th><th>Type</th><th>Date</th><th>Time In</th><th>Time Out</th><th>Class / Department</th><th>Section</th><th>Subject</th><th>Officer</th><th>Status</th><th>Remarks</th><th>Actions</th></tr></thead><tbody data-att-table></tbody></table><div class="attendance-empty" data-att-empty>No attendance records found.</div></div></div><div class="attendance-toast" data-att-toast></div>`;
    const newAttendanceButton=sec.querySelector('[data-att-new]');
    const attendanceHeaderActions=document.createElement('div');
    attendanceHeaderActions.className='attendance-header-actions';
    const attendanceScannerButton=document.createElement('button');
    attendanceScannerButton.className='attendance-btn attendance-btn-light';
    attendanceScannerButton.type='button';
    attendanceScannerButton.dataset.attendanceScanner='';
    attendanceScannerButton.setAttribute('aria-label','Open QR or face attendance scanner');
    attendanceScannerButton.title='Open QR or face attendance scanner';
    attendanceScannerButton.innerHTML='<i class="fas fa-qrcode" aria-hidden="true"></i> QR / Face';
    newAttendanceButton.replaceWith(attendanceHeaderActions);
    attendanceHeaderActions.append(newAttendanceButton,attendanceScannerButton);
    sec.querySelector('.attendance-header .attendance-brand p')?.remove();
    sec.querySelector('[data-att-stat="rate"]')?.closest('.attendance-stat')?.remove();
    const historySearchInput=sec.querySelector('[data-att-search]');
    historySearchInput.placeholder='Search name, ID, class or section';
    historySearchInput.setAttribute('aria-label','Search attendance by name, ID, class, or section');
    const members = [];
    const key='schoolAttendanceRecords';let records=JSON.parse(localStorage.getItem(key)||'[]');let state={};let editingIndex=-1;let hasUnsavedChanges=false;let loadedAttendanceDate='';const fields=()=>Object.fromEntries([...sec.querySelectorAll('[data-att-field]')].map(field=>[field.name,field.value]));const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&gt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]));const today=()=>{const date=new Date();return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`};const toast=(message,centered=false)=>{const el=sec.querySelector('[data-att-toast]');el.textContent=message;el.classList.toggle('attendance-toast-centered',centered);el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show','attendance-toast-centered'),2400)};const filteredMembers=()=>{if(editingIndex>=0){const member=rosterMemberForAttendance(records[editingIndex]);return member?[member]:[]}const type=fields().memberType;return type==='All Members'?members:members.filter(member=>member.type===type)};
    const attendanceStatuses=['Present','Absent','Sick','Late','Early Leaving','Excused'];
    const attendanceStatusHasCheckIn=status=>['Present','Late','Early Leaving'].includes(status);
    const attendanceScheduleKey = `schoolAttendanceSettings:${encodeURIComponent(String(
        window.schoolPortalData?.getIdentity?.()?.schoolId || schoolProfile.id || 'default'
    ))}`;
    const validAttendanceTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    let attendanceSchedule = { signInTime: '', signOutTime: '' };
    try {
        const savedSchedule = JSON.parse(localStorage.getItem(attendanceScheduleKey) || '{}');
        if (savedSchedule && typeof savedSchedule === 'object' && !Array.isArray(savedSchedule)) {
            attendanceSchedule = {
                signInTime: validAttendanceTime(savedSchedule.signInTime) ? savedSchedule.signInTime : '',
                signOutTime: validAttendanceTime(savedSchedule.signOutTime) ? savedSchedule.signOutTime : ''
            };
        }
    } catch (error) {
        console.error('Attendance schedule settings could not be loaded.', error);
        toast('Attendance schedule settings could not be loaded.');
    }
    const attendanceSchedulePanel = document.createElement('div');
    attendanceSchedulePanel.className = 'attendance-schedule-settings';
    attendanceSchedulePanel.innerHTML = `<div class="attendance-schedule-description"><strong>Attendance schedule</strong><span>Check-ins after the sign-in time are marked Late. Sign-out time is a schedule reference; check-out is recorded by the scanner.</span></div><label>Sign-in time<input type="time" data-att-sign-in-time></label><label>Sign-out time<input type="time" data-att-sign-out-time></label><button class="attendance-btn attendance-btn-light" type="button" data-att-save-schedule>Save times</button>`;
    const attendanceSignInInput = attendanceSchedulePanel.querySelector('[data-att-sign-in-time]');
    const attendanceSignOutInput = attendanceSchedulePanel.querySelector('[data-att-sign-out-time]');
    attendanceSignInInput.value = attendanceSchedule.signInTime;
    attendanceSignOutInput.value = attendanceSchedule.signOutTime;
    sec.querySelector('.attendance-stats')?.after(attendanceSchedulePanel);
    const attendanceIsAfterSignInTime = (timestamp, time = attendanceSchedule.signInTime) => {
        if (!time) return false;
        const [hour, minute] = time.split(':').map(Number);
        let actual;
        if (timestamp instanceof Date) actual = timestamp;
        else if (typeof timestamp === 'string' && /^([01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(timestamp)) {
            const [actualHour, actualMinute, actualSecond = '0'] = timestamp.split(':').map(Number);
            actual = new Date();
            actual.setHours(actualHour, actualMinute, actualSecond, 0);
        } else if (timestamp && typeof timestamp.toDate === 'function') actual = timestamp.toDate();
        else actual = new Date(timestamp);
        return actual.getHours() * 3600 + actual.getMinutes() * 60 + actual.getSeconds() > hour * 3600 + minute * 60;
    };
    const statusForAttendanceTime = (status, date, timestamp) =>
        status === 'Present' && date === today() && attendanceIsAfterSignInTime(timestamp) ? 'Late' : status;
    attendanceSchedulePanel.querySelector('[data-att-save-schedule]').addEventListener('click', () => {
        const nextSchedule = {
            signInTime: attendanceSignInInput.value,
            signOutTime: attendanceSignOutInput.value
        };
        try {
            localStorage.setItem(attendanceScheduleKey, JSON.stringify(nextSchedule));
        } catch (error) {
            console.error('Attendance schedule settings could not be saved.', error);
            toast('Attendance schedule settings could not be saved.');
            return;
        }
        attendanceSchedule = nextSchedule;
        window.dispatchEvent(new CustomEvent('school-portal-attendance-schedule-updated', {
            detail: { ...attendanceSchedule }
        }));
        toast('Attendance schedule saved.');
    });
    const attendanceStatusKey=status=>String(status||'').toLowerCase().replace(/\s+/g,'-');
    const attendanceStatusLabel=status=>status==='Late'?'Late coming':status;
    const attendanceStatusMark=status=>({Present:'✓',Absent:'×',Sick:'S',Late:'◷','Early Leaving':'EL',Excused:'E'}[status]||'—');
    const attendanceStatusCalendarLabel=status=>({Present:'Present',Absent:'Absent',Sick:'Sick',Late:'Late','Early Leaving':'Early',Excused:'Excused'}[status]||'');
    const fieldGrid=sec.querySelector('.attendance-fields');
    const attendanceDateInput=fieldGrid.querySelector('[name="date"]');
    const attendanceDateField=attendanceDateInput.closest('.attendance-field');
    const academicYearField=fieldGrid.querySelector('[name="academicYear"]').closest('.attendance-field');
    const academicPeriodField=fieldGrid.querySelector('[name="period"]').closest('.attendance-field');
    const memberTypeField=fieldGrid.querySelector('[name="memberType"]').closest('.attendance-field');
    const classField=fieldGrid.querySelector('[name="classDepartment"]').closest('.attendance-field');
    const sectionField=fieldGrid.querySelector('[name="section"]').closest('.attendance-field');
    const subjectField=fieldGrid.querySelector('[name="subject"]').closest('.attendance-field');
    const teacherField=fieldGrid.querySelector('[name="teacher"]').closest('.attendance-field');
    attendanceDateField.classList.add('attendance-field-date');
    academicYearField.classList.add('attendance-field-year');
    academicPeriodField.classList.add('attendance-field-period');
    memberTypeField.classList.add('attendance-field-type');
    classField.classList.add('attendance-field-class');
    sectionField.classList.add('attendance-field-section');
    subjectField.classList.add('attendance-field-subject');
    teacherField.classList.add('attendance-field-teacher');
    const dateControl=document.createElement('div');
    dateControl.className='attendance-date-control';
    const todayButton=document.createElement('button');
    todayButton.className='attendance-today-btn';
    todayButton.type='button';
    todayButton.dataset.attToday='';
    todayButton.textContent='Today';
    attendanceDateInput.replaceWith(dateControl);
    dateControl.append(attendanceDateInput,todayButton);
    const markActions=sec.querySelector('.attendance-mark-actions');
    const rosterSearch=document.createElement('input');
    rosterSearch.className='attendance-roster-search';
    rosterSearch.type='search';
    rosterSearch.placeholder='Search students by name or ID';
    rosterSearch.setAttribute('aria-label','Search attendance roster');
    rosterSearch.dataset.attRosterSearch='';
    const rosterCount=document.createElement('span');
    rosterCount.className='attendance-roster-count';
    rosterCount.dataset.attRosterCount='';
    rosterCount.setAttribute('role','status');
    rosterCount.setAttribute('aria-live','polite');
    const markAllPresent=document.createElement('button');
    markAllPresent.className='attendance-btn attendance-btn-green';
    markAllPresent.type='button';
    markAllPresent.dataset.attAll='Present';
    markAllPresent.title='Mark everyone in the selected roster present. Individual statuses can still be changed before saving.';
    markAllPresent.innerHTML='<i class="fas fa-check" aria-hidden="true"></i> Mark all present';
    markActions.replaceChildren(rosterSearch,rosterCount,markAllPresent);
    const unmarkedSummary=document.createElement('div');
    unmarkedSummary.className='attendance-summary-box attendance-summary-unmarked';
    unmarkedSummary.innerHTML='<strong data-att-count="Unmarked">0</strong><span>Unmarked</span>';
    const attendanceSummary=sec.querySelector('.attendance-summary');
    attendanceSummary.querySelector('[data-att-count="Late"]').nextElementSibling.textContent='Late coming';
    ['Sick','Early Leaving'].forEach(status=>{
        const box=document.createElement('div');
        box.className=`attendance-summary-box attendance-summary-${attendanceStatusKey(status)}`;
        box.innerHTML=`<strong data-att-count="${status}">0</strong><span>${attendanceStatusLabel(status)}</span>`;
        attendanceSummary.appendChild(box);
    });
    attendanceSummary.appendChild(unmarkedSummary);
    const saveStatus=document.createElement('span');
    saveStatus.className='attendance-save-status';
    saveStatus.dataset.attSaveStatus='';
    saveStatus.setAttribute('role','status');
    saveStatus.setAttribute('aria-live','polite');
    sec.querySelector('.attendance-form-actions').prepend(saveStatus);
    const setSaveStatus=message=>{saveStatus.textContent=message};
    const markUnsaved=()=>{hasUnsavedChanges=true;setSaveStatus('Unsaved changes')};
    const attendanceTableHeader = sec.querySelector('[data-att-table]')?.closest('table')?.querySelector('thead tr');
    if (attendanceTableHeader && !attendanceTableHeader.querySelector('[data-att-member-id-heading]')) {
        const memberIdHeading = document.createElement('th');
        memberIdHeading.dataset.attMemberIdHeading = '';
        memberIdHeading.textContent = 'Member ID';
        attendanceTableHeader.insertBefore(memberIdHeading, attendanceTableHeader.children[2] || null);
    }
    const historyRecordsSection = sec.querySelector('.attendance-records');
    const historyTableWrap = historyRecordsSection?.querySelector('.attendance-table-wrap');
    const historyFilters = document.createElement('div');
    historyFilters.className = 'attendance-history-filters';
    historyFilters.id = 'attendanceHistoryAdvancedFilters';
    historyFilters.innerHTML = `<label>Member type<select aria-label="Filter attendance by member type" data-att-history-type><option value="">All types</option><option>Students</option><option>Teachers</option><option>Staff</option></select></label><label>Class / department<select aria-label="Filter attendance by class or department" data-att-history-class><option value="">All classes</option></select></label><label>Section<select aria-label="Filter attendance by section" data-att-history-section><option value="">All sections</option></select></label>`;
    const historyStatusSelect=sec.querySelector('[data-att-status]');
    [...historyStatusSelect.options].find(option=>option.value==='Late').textContent='Late coming';
    ['Sick','Early Leaving'].forEach(status=>historyStatusSelect.add(new Option(attendanceStatusLabel(status),status)));
    const historyStatusLabel = document.createElement('label');
    historyStatusLabel.append('Status', historyStatusSelect);
    historyFilters.prepend(historyStatusLabel);
    const historyToolbar = historyRecordsSection?.querySelector('.attendance-tools');
    const historyFilterToggle = document.createElement('button');
    historyFilterToggle.type = 'button';
    historyFilterToggle.className = 'attendance-btn attendance-btn-light attendance-history-filter-toggle';
    historyFilterToggle.setAttribute('aria-controls', historyFilters.id);
    historyFilterToggle.setAttribute('aria-expanded', 'false');
    historyFilterToggle.innerHTML = '<i class="fas fa-filter" aria-hidden="true"></i> Filters';
    const historyActiveFilters = document.createElement('div');
    historyActiveFilters.className = 'attendance-history-active-filters';
    historyActiveFilters.setAttribute('aria-label', 'Active attendance filters');
    historyFilters.append(historyActiveFilters);
    const historyActions = document.createElement('div');
    historyActions.className = 'attendance-history-actions';
    const historyQuickFilters = document.createElement('div');
    historyQuickFilters.className = 'attendance-history-quick-filters';
    historyQuickFilters.setAttribute('role', 'group');
    historyQuickFilters.setAttribute('aria-label', 'Apply a status to selected attendance members');
    historyQuickFilters.innerHTML = `<button type="button" class="attendance-quick-status status-sick" data-att-quick-status="Sick" aria-label="Mark selected records Sick">Sick</button><button type="button" class="attendance-quick-status status-early-leaving" data-att-quick-status="Early Leaving" aria-label="Mark selected records Early leaving">Early leaving</button><button type="button" class="attendance-quick-status status-present" data-att-quick-status="Present" aria-label="Mark selected records Present">Present</button><button type="button" class="attendance-quick-status status-absent" data-att-quick-status="Absent" aria-label="Mark selected records Absent">Absent</button><button type="button" class="attendance-quick-status status-late" data-att-quick-status="Late" aria-label="Mark selected records Late">Late</button>`;
    const historyControlRow = document.createElement('div');
    historyControlRow.className = 'attendance-history-control-row';
    const historyHeadingCount = document.createElement('span');
    historyHeadingCount.className = 'attendance-history-heading-count';
    const historyHeading = historyRecordsSection?.querySelector('.attendance-record-title > div:last-child');
    const historyTitle = historyHeading?.querySelector('h3');
    if (historyTitle) historyTitle.textContent = "Today's Attendance Register";
    historyHeading?.querySelector('.attendance-subtitle')?.remove();
    historyHeading?.append(historyHeadingCount);
    const printAttendanceButton = historyToolbar?.querySelector('[data-att-print]');
    const exportAttendanceButton = historyToolbar?.querySelector('[data-att-export]');
    if (printAttendanceButton) historyActions.append(printAttendanceButton);
    if (exportAttendanceButton) historyActions.append(exportAttendanceButton);
    historyControlRow.append(historyFilterToggle, historyActions);
    if (historyToolbar) {
        historyToolbar.insertBefore(historyQuickFilters, historySearchInput);
        historyToolbar.append(historyControlRow, historyFilters);
    }
    const mobileQuickStatusCalendar = document.createElement('div');
    mobileQuickStatusCalendar.className = 'attendance-mobile-calendar-overlay';
    mobileQuickStatusCalendar.hidden = true;
    mobileQuickStatusCalendar.innerHTML = `<section class="attendance-mobile-calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="attendanceMobileCalendarTitle"><header class="attendance-mobile-calendar-heading"><div><p>Choose attendance date</p><h2 id="attendanceMobileCalendarTitle" data-mobile-calendar-month></h2></div><div class="attendance-mobile-calendar-nav"><button type="button" data-mobile-calendar-prev aria-label="Previous month"><i class="fas fa-chevron-left" aria-hidden="true"></i></button><button type="button" data-mobile-calendar-next aria-label="Next month"><i class="fas fa-chevron-right" aria-hidden="true"></i></button></div></header><div class="attendance-mobile-calendar-weekdays" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div class="attendance-mobile-calendar-days" data-mobile-calendar-days role="group" aria-label="Choose a day"></div><p class="attendance-mobile-calendar-selected" data-mobile-calendar-selected aria-live="polite"></p><footer class="attendance-mobile-calendar-actions"><button type="button" class="attendance-mobile-calendar-cancel" data-mobile-calendar-cancel>Cancel</button><button type="button" class="attendance-mobile-calendar-confirm" data-mobile-calendar-confirm>OK</button></footer></section>`;
    sec.append(mobileQuickStatusCalendar);
    let pendingMobileQuickStatus = null;
    let mobileCalendarSelectedDate = today();
    let mobileCalendarMonth = new Date(`${mobileCalendarSelectedDate}T00:00:00`);
    let mobileCalendarReturnFocus = null;
    const renderMobileQuickStatusCalendar = () => {
        const year = mobileCalendarMonth.getFullYear();
        const month = mobileCalendarMonth.getMonth();
        const monthStart = new Date(year, month, 1);
        const firstWeekday = monthStart.getDay();
        const dayCount = new Date(year, month + 1, 0).getDate();
        const selectedDateLabel = new Date(`${mobileCalendarSelectedDate}T00:00:00`)
            .toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        mobileQuickStatusCalendar.querySelector('[data-mobile-calendar-month]').textContent =
            monthStart.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        mobileQuickStatusCalendar.querySelector('[data-mobile-calendar-selected]').textContent =
            `Selected: ${selectedDateLabel}`;
        mobileQuickStatusCalendar.querySelector('[data-mobile-calendar-days]').innerHTML = [
            ...Array.from({ length: firstWeekday }, () => '<span class="attendance-mobile-calendar-empty" aria-hidden="true"></span>'),
            ...Array.from({ length: dayCount }, (_, index) => {
                const day = index + 1;
                const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isToday = date === today();
                const isSelected = date === mobileCalendarSelectedDate;
                return `<button type="button" class="attendance-mobile-calendar-day${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}" data-mobile-calendar-date="${date}" aria-label="${new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${isToday ? ', today' : ''}" aria-pressed="${isSelected}"${isToday ? ' aria-current="date"' : ''}>${day}</button>`;
            })
        ].join('');
    };
    const closeMobileQuickStatusCalendar = cancel => {
        if (cancel) pendingMobileQuickStatus = null;
        mobileQuickStatusCalendar.hidden = true;
        document.body.classList.remove('attendance-date-picker-open');
        mobileCalendarReturnFocus?.focus();
        mobileCalendarReturnFocus = null;
    };
    const openMobileQuickStatusCalendar = (status, indices, trigger) => {
        pendingMobileQuickStatus = { status, indices };
        mobileCalendarSelectedDate = today();
        mobileCalendarMonth = new Date(`${mobileCalendarSelectedDate}T00:00:00`);
        mobileCalendarMonth.setDate(1);
        mobileCalendarReturnFocus = trigger;
        renderMobileQuickStatusCalendar();
        mobileQuickStatusCalendar.hidden = false;
        document.body.classList.add('attendance-date-picker-open');
        mobileQuickStatusCalendar.querySelector(`[data-mobile-calendar-date="${mobileCalendarSelectedDate}"]`)?.focus();
    };
    mobileQuickStatusCalendar.addEventListener('click', event => {
        const day = event.target.closest('[data-mobile-calendar-date]');
        if (day) {
            mobileCalendarSelectedDate = day.dataset.mobileCalendarDate;
            renderMobileQuickStatusCalendar();
            mobileQuickStatusCalendar.querySelector(`[data-mobile-calendar-date="${mobileCalendarSelectedDate}"]`)?.focus();
            return;
        }
        if (event.target.closest('[data-mobile-calendar-prev]')) {
            mobileCalendarMonth.setMonth(mobileCalendarMonth.getMonth() - 1);
            renderMobileQuickStatusCalendar();
            mobileQuickStatusCalendar.querySelector('[data-mobile-calendar-prev]').focus();
            return;
        }
        if (event.target.closest('[data-mobile-calendar-next]')) {
            mobileCalendarMonth.setMonth(mobileCalendarMonth.getMonth() + 1);
            renderMobileQuickStatusCalendar();
            mobileQuickStatusCalendar.querySelector('[data-mobile-calendar-next]').focus();
            return;
        }
        if (event.target.closest('[data-mobile-calendar-cancel]')) {
            closeMobileQuickStatusCalendar(true);
            return;
        }
        if (event.target.closest('[data-mobile-calendar-confirm]')) {
            const pending = pendingMobileQuickStatus;
            closeMobileQuickStatusCalendar(false);
            pendingMobileQuickStatus = null;
            if (pending) {
                void applyQuickAttendanceStatusForDate(pending.status, pending.indices, mobileCalendarSelectedDate);
            }
        }
    });
    mobileQuickStatusCalendar.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeMobileQuickStatusCalendar(true);
            return;
        }
        if (event.key !== 'Tab') return;
        const focusable = [...mobileQuickStatusCalendar.querySelectorAll('button')]
            .filter(button => !button.disabled);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
    mobileQuickStatusCalendar.addEventListener('click', event => {
        if (event.target === mobileQuickStatusCalendar) closeMobileQuickStatusCalendar(true);
    });
    historyQuickFilters.addEventListener('click', event => {
        const button = event.target.closest('[data-att-quick-status]');
        if (!button || button.disabled) return;
        if (!selectedAttendanceMemberKeys.size) {
            toast('Select at least one member before applying a status.', true);
            return;
        }
        if (window.matchMedia('(max-width: 768px)').matches) {
            openMobileQuickStatusCalendar(button.dataset.attQuickStatus, [...selectedAttendanceMemberKeys], button);
            return;
        }
        void applyQuickAttendanceStatus(button.dataset.attQuickStatus);
    });
    historyFilterToggle.addEventListener('click', () => {
        const isOpen = historyFilters.classList.toggle('is-open');
        historyFilterToggle.setAttribute('aria-expanded', String(isOpen));
    });
    const historyPagination = document.createElement('div');
    historyPagination.className = 'attendance-history-pagination';
    historyPagination.innerHTML = `<span data-att-history-count></span><label>Rows per page <select data-att-history-page-size aria-label="Attendance register rows per page"><option>10</option><option selected>25</option><option>50</option><option>100</option></select></label><div><button type="button" class="attendance-btn attendance-btn-light" data-att-history-prev aria-label="Previous page" title="Previous page"><i class="fas fa-chevron-left" aria-hidden="true"></i></button><span data-att-history-page></span><button type="button" class="attendance-btn attendance-btn-light" data-att-history-next aria-label="Next page" title="Next page"><i class="fas fa-chevron-right" aria-hidden="true"></i></button></div>`;
    const historyContent = document.createElement('div');
    historyContent.className = 'attendance-history-content';
    historyContent.id = 'attendanceHistoryContent';
    if (historyTableWrap) {
        historyTableWrap.before(historyContent);
        historyContent.append(historyTableWrap, historyPagination);
    }
    const historyToggleButton = document.createElement('button');
    historyToggleButton.type = 'button';
    historyToggleButton.className = 'attendance-btn attendance-btn-light attendance-history-toggle';
    historyToggleButton.setAttribute('aria-controls', historyContent.id);
    historyToggleButton.setAttribute('aria-expanded', 'true');
    historyToggleButton.innerHTML = '<i class="fas fa-chevron-up" aria-hidden="true"></i> Hide register';
    historyRecordsSection?.querySelector('.attendance-record-title')?.append(historyToggleButton);
    historyToggleButton.addEventListener('click', () => {
        historyContent.hidden = !historyContent.hidden;
        const isExpanded = !historyContent.hidden;
        historyToggleButton.setAttribute('aria-expanded', String(isExpanded));
        historyToggleButton.innerHTML = `<i class="fas fa-chevron-${isExpanded ? 'up' : 'down'}" aria-hidden="true"></i> ${isExpanded ? 'Hide' : 'Show'} register`;
    });
    let historyPage = 0;
    let historyPageSize = 25;
    const selectedAttendanceMemberKeys = new Set();
    const register = document.createElement('section');
    register.className = 'attendance-panel attendance-register';
    register.id = 'monthlyAttendanceRegister';
    register.hidden = true;
    register.innerHTML = `<div class="attendance-register-heading"><div><h3>Monthly Register</h3><p>View and update attendance one month at a time.</p></div><strong data-att-register-count></strong></div><div class="attendance-register-filters"><label>Month<input type="month" data-att-register-month></label><label>Member type<select data-att-register-type><option value="">All types</option><option>Students</option><option>Teachers</option><option>Staff</option></select></label><label>Class / department<select data-att-register-class><option value="">All classes</option></select></label><label>Section<select data-att-register-section><option value="">All sections</option></select></label><label>Status<select data-att-register-status><option value="">All statuses</option><option>Present</option><option>Absent</option><option>Late</option><option>Excused</option></select></label><label>Find member<input type="search" placeholder="Name or member ID" data-att-register-search></label></div><div class="attendance-register-wrap"><table><thead data-att-register-head></thead><tbody data-att-register-table></tbody></table></div><p class="attendance-register-legend"><span class="present">P Present</span><span class="absent">A Absent</span><span class="late">L Late</span><span class="excused">E Excused</span><span>— Not marked</span></p>`;
    ['Sick','Early Leaving'].forEach(status=>register.querySelector('[data-att-register-status]').add(new Option(attendanceStatusLabel(status),status)));
    register.querySelector('.attendance-register-legend').insertAdjacentHTML('afterbegin','<span class="sick">S Sick</span><span class="early-leaving">EL Early leaving</span>');
    register.querySelector('.attendance-register-legend .late').textContent='L Late coming';
    [...register.querySelector('[data-att-register-status]').options].find(option=>option.value==='Late').textContent='Late coming';
    sec.querySelector('.attendance-mark-header p').textContent='Select an attendance status for each member.';
    const registerPagination = document.createElement('div');
    registerPagination.className = 'attendance-register-pagination';
    registerPagination.innerHTML = `<span data-att-register-page-count></span><label>Rows per page <select data-att-register-page-size aria-label="Monthly register rows per page"><option>10</option><option selected>25</option><option>50</option><option>100</option></select></label><div><button type="button" class="attendance-btn attendance-btn-light" data-att-register-prev aria-label="Previous page" title="Previous page"><i class="fas fa-chevron-left" aria-hidden="true"></i></button><span data-att-register-page></span><button type="button" class="attendance-btn attendance-btn-light" data-att-register-next aria-label="Next page" title="Next page"><i class="fas fa-chevron-right" aria-hidden="true"></i></button></div>`;
    register.querySelector('.attendance-register-wrap')?.after(registerPagination);
    const registerToggleWrap = document.createElement('div');
    registerToggleWrap.className = 'attendance-register-toggle-wrap';
    const registerToggleButton = document.createElement('button');
    registerToggleButton.type = 'button';
    registerToggleButton.className = 'attendance-btn attendance-btn-light';
    registerToggleButton.setAttribute('aria-controls', register.id);
    registerToggleButton.setAttribute('aria-expanded', 'false');
    registerToggleButton.innerHTML = '<i class="fas fa-chevron-down" aria-hidden="true"></i> Show Monthly Register';
    registerToggleWrap.append(registerToggleButton);
    registerToggleButton.addEventListener('click', () => {
        register.hidden = !register.hidden;
        const isExpanded = !register.hidden;
        registerToggleButton.setAttribute('aria-expanded', String(isExpanded));
        registerToggleButton.innerHTML = `<i class="fas fa-chevron-${isExpanded ? 'up' : 'down'}" aria-hidden="true"></i> ${isExpanded ? 'Hide' : 'Show'} Monthly Register`;
    });
    attendanceSchedulePanel.after(registerToggleWrap, register);
    const reportOverlay=document.createElement('div');
    reportOverlay.className='attendance-report-overlay';
    reportOverlay.hidden=true;
    reportOverlay.innerHTML=`<section class="attendance-report-dialog" role="dialog" aria-modal="true" aria-labelledby="attendanceReportTitle"><header class="attendance-report-header"><div class="attendance-report-profile"><div class="attendance-report-avatar" data-att-report-avatar></div><div><h2 id="attendanceReportTitle" data-att-report-name></h2><p><span data-att-report-id></span><span data-att-report-type></span></p></div></div><label class="attendance-report-year-label">Calendar year<select data-att-report-year aria-label="Attendance report calendar year"></select></label><label class="attendance-report-month-filter-label">Month<select data-att-report-month-filter aria-label="Filter attendance report by month"><option value="">All months</option></select></label><button class="attendance-report-close" type="button" data-att-report-close aria-label="Close attendance report"><i class="fas fa-xmark" aria-hidden="true"></i></button></header><div class="attendance-report-summary" data-att-report-summary></div><div class="attendance-report-legend"><span><i class="present"></i>Present</span><span><i class="absent"></i>Absent</span><span><i class="sick"></i>Sick</span><span><i class="late"></i>Late coming</span><span><i class="early-leaving"></i>Early leaving</span><span><i class="excused"></i>Excused</span><span><i class="unmarked"></i>Not marked</span></div><div class="attendance-report-month-nav"><button type="button" data-att-report-prev aria-label="Previous month"><i class="fas fa-chevron-left" aria-hidden="true"></i><span>Previous</span></button><strong data-att-report-month-label></strong><button type="button" data-att-report-next aria-label="Next month"><span>Next</span><i class="fas fa-chevron-right" aria-hidden="true"></i></button></div><div class="attendance-report-calendar-grid" data-att-report-calendar></div><section class="attendance-report-day-detail" data-att-report-day-detail hidden aria-live="polite"></section><p class="attendance-report-note">Days without a saved attendance record are marked Not marked.</p><footer class="attendance-report-actions"><button type="button" class="attendance-action attendance-view" data-att-report-download title="Download the selected month or year as a CSV report"><i class="fas fa-download" aria-hidden="true"></i> Download report</button><button type="button" class="attendance-action attendance-edit" data-att-report-edit aria-label="Edit the record used to open this report">Edit</button><button type="button" class="attendance-action attendance-delete" data-att-report-delete aria-label="Delete the record used to open this report">Delete</button></footer></section>`;
    reportOverlay.querySelector('[data-att-report-day-detail]').insertAdjacentHTML('afterend',`<section class="attendance-report-details" data-att-report-details aria-labelledby="attendanceReportDetailsTitle" hidden>
        <div class="attendance-report-document-tools" role="group" aria-label="Attendance report actions">
            <div class="attendance-report-document-navigation">
                <button type="button" class="attendance-action attendance-edit" data-att-report-close-screen aria-label="Close attendance report"><i class="fas fa-xmark" aria-hidden="true"></i> <span>Close</span></button>
            </div>
            <div class="attendance-report-document-output-actions">
                <button type="button" class="attendance-action attendance-view" data-att-report-print><i class="fas fa-print" aria-hidden="true"></i> Print</button>
                <button type="button" class="attendance-action attendance-edit" data-att-report-save><i class="fas fa-file-arrow-down" aria-hidden="true"></i> Save PDF</button>
                <button type="button" class="attendance-action attendance-view" data-att-report-share><i class="fas fa-share-nodes" aria-hidden="true"></i> Share</button>
            </div>
        </div>
        <article class="attendance-report-document">
            <header class="attendance-report-document-header">
                <div class="attendance-report-document-brand">
                    <div class="attendance-report-document-logo"><img data-att-report-school-logo alt="" hidden><span data-att-report-school-monogram></span></div>
                    <div><p>OFFICIAL SCHOOL RECORD</p><h2 data-att-report-school-name></h2><small data-att-report-school-code></small></div>
                </div>
                <div class="attendance-report-document-mark"><span>STUDENT SERVICES</span><strong>ATTENDANCE</strong><small>CONFIDENTIAL STUDENT RECORD</small></div>
            </header>
            <div class="attendance-report-document-title">
                <div><span>ACADEMIC RECORD</span><h3 id="attendanceReportDetailsTitle">Attendance Report</h3></div>
                <div><strong data-att-report-period></strong><small>Generated <time data-att-report-generated></time></small></div>
            </div>
            <dl class="attendance-report-document-member">
                <div><dt>Student / Member</dt><dd data-att-report-document-name></dd></div>
                <div><dt>Member ID</dt><dd data-att-report-document-id></dd></div>
                <div><dt>Member type</dt><dd data-att-report-document-type></dd></div>
                <div><dt>Class / department</dt><dd data-att-report-document-class></dd></div>
                <div><dt>Section</dt><dd data-att-report-document-section></dd></div>
                <div><dt>Academic year</dt><dd data-att-report-document-academic-year></dd></div>
            </dl>
            <div class="attendance-report-document-summary" data-att-report-document-summary></div>
            <div class="attendance-report-document-table-heading"><h4>Attendance register</h4><span data-att-report-record-count></span></div>
            <div class="attendance-report-details-wrap"><table><thead><tr><th>Date</th><th>Status</th><th>Class / department</th><th>Section</th><th>Period</th><th>Subject</th><th>Officer</th><th>Time in</th><th>Time out</th><th>Remarks</th></tr></thead><tbody data-att-report-records></tbody></table></div>
            <footer class="attendance-report-document-footer">
                <div class="attendance-report-signatories">
                    <div class="attendance-report-signature"><span class="attendance-report-signature-line"></span><strong data-att-report-officer-name></strong><small>Class Teacher / Attendance Officer</small></div>
                    <div class="attendance-report-signature"><span class="attendance-report-signature-line"></span><strong data-att-report-principal-name></strong><small>Principal / Headteacher</small></div>
                    <div class="attendance-report-stamp" aria-label="Space for the school's official stamp"><span></span><small>OFFICIAL SCHOOL STAMP</small></div>
                </div>
                <p>Generated from the school attendance register. Signatures and stamp should be completed by authorized school staff.</p>
            </footer>
        </article>
    </section>`);
    const reportViewButton=document.createElement('button');
    reportViewButton.type='button';
    reportViewButton.className='attendance-action attendance-view';
    reportViewButton.dataset.attReportView='';
    reportViewButton.setAttribute('aria-label','View attendance report');
    reportViewButton.setAttribute('aria-expanded','false');
    reportViewButton.innerHTML='<i class="fas fa-eye" aria-hidden="true"></i> View report';
    reportOverlay.querySelector('.attendance-report-actions').prepend(reportViewButton);
    sec.append(reportOverlay);
    const reportYearSelect=reportOverlay.querySelector('[data-att-report-year]');
    const reportMonthFilter=reportOverlay.querySelector('[data-att-report-month-filter]');
    const reportSummary=reportOverlay.querySelector('[data-att-report-summary]');
    const reportCalendar=reportOverlay.querySelector('[data-att-report-calendar]');
    const reportDetails=reportOverlay.querySelector('[data-att-report-details]');
    const reportDetailRecords=reportOverlay.querySelector('[data-att-report-records]');
    const reportDetailCount=reportOverlay.querySelector('[data-att-report-record-count]');
    const reportDocumentSummary=reportOverlay.querySelector('[data-att-report-document-summary]');
    const reportSchoolLogoImage=reportOverlay.querySelector('[data-att-report-school-logo]');
    const reportSchoolMonogram=reportOverlay.querySelector('[data-att-report-school-monogram]');
    const reportDocumentSchoolName=reportOverlay.querySelector('[data-att-report-school-name]');
    const reportDocumentSchoolCode=reportOverlay.querySelector('[data-att-report-school-code]');
    const reportMonthLabel=reportOverlay.querySelector('[data-att-report-month-label]');
    const reportDayDetail=reportOverlay.querySelector('[data-att-report-day-detail]');
    let reportMember=null;
    let reportRecordIndex=-1;
    let showingAttendanceReportDetails=false;
    let reportReturnFocus=null;
    let selectedReportMonth=new Date().getMonth();
    let selectedReportDate='';
    reportDocumentSchoolName.textContent=reportSchoolName;
    reportDocumentSchoolCode.textContent=schoolProfile.id?`School ID ${schoolProfile.id}`:'';
    reportSchoolMonogram.textContent=reportSchoolName.split(/\s+/).slice(0,2).map(word=>word[0]||'').join('').toUpperCase();
    if(reportSchoolLogo){
        reportSchoolLogoImage.addEventListener('error',()=>{
            reportSchoolLogoImage.hidden=true;
            reportSchoolMonogram.hidden=false;
            console.warn('The school logo could not be loaded for the attendance report.');
        });
        reportSchoolLogoImage.src=reportSchoolLogo;
        reportSchoolLogoImage.hidden=false;
        reportSchoolMonogram.hidden=true;
    }
    const reportMonthNames=Array.from({length:12},(_,month)=>new Date(2000,month,1).toLocaleDateString(undefined,{month:'long'}));
    reportMonthNames.forEach((name,month)=>reportMonthFilter.add(new Option(name,String(month))));
    let registerPage = 0;
    let registerPageSize = 25;
    let allRosterMembers = [];
    let rosterReady = false;
    let rosterSubscriptions = [];
    let rosterIdentityKey = '';
    let attendanceSubscription = null;
    let attendanceIdentityKey = '';
    const rosterSources = [
        { collection: 'students', type: 'Students' },
        { collection: 'teachers', type: 'Teachers' },
        { collection: 'staff', type: 'Staff' }
    ];
    const memberFromRecord = (record, type) => {
        const name = record.fullName || record.studentName || record.teacherName || record.staffName
            || record.name || [record.firstName, record.lastName].filter(Boolean).join(' ');
        const id = String(record.id || record.studentId || record.employeeId || record.staffId || '');
        if (!id || !name) return null;
        return {
            id,
            displayId: String(record.admissionNo || record.admissionNumber || record.studentId
                || record.employeeId || record.staffId || id),
            name,
            type,
            class: record.className || record.class || record.grade || record.department
                || (type === 'Teachers' ? 'Teaching Staff' : type === 'Staff' ? 'Support Staff' : ''),
            section: record.section || record.sectionName || 'General',
            designation: record.designation || record.jobTitle || record.position || '',
            photo: record.photo || record.photoURL || record.photoUrl || record.profilePhoto || record.imageUrl || ''
        };
    };
    const attendanceRecordForMember=(member,date=fields().date)=>{
        const matches=records.filter(record=>
            record.date===date
            && [record.memberId,record.studentId,record.memberDisplayId].filter(Boolean).map(String)
                .some(identifier=>identifier===member.id||identifier===member.displayId)
            && (!record.memberType||record.memberType===member.type)
        );
        return matches.find(record=>record.checkInAt||record.checkOutAt||record.checkIn||record.checkOut||record.timeIn||record.timeOut)
            ||matches[0];
    };
    const initialAttendanceState=member=>{
        const record=attendanceRecordForMember(member);
        return {status:record?.status||'',note:record?.remarks||''};
    };
    const rosterMemberForAttendance = record => {
        const identifiers = [record.memberId, record.studentId, record.memberDisplayId]
            .filter(Boolean).map(String);
        return allRosterMembers.find(member =>
            (identifiers.includes(member.id) || identifiers.includes(member.displayId))
            && (!record.memberType || member.type === record.memberType));
    };
    const attendanceMemberKey = member => JSON.stringify([member.type, member.id]);
    const attendanceRegistryMembers = () => {
        const registry = new Map(allRosterMembers.map(member => [attendanceMemberKey(member), member]));
        records.forEach(record => {
            const matchedMember = rosterMemberForAttendance(record);
            if (rosterReady && !matchedMember) return;
            const member = matchedMember || {
                id: String(record.memberId || record.studentId || record.memberDisplayId || record.memberName || ''),
                displayId: String(record.memberDisplayId || record.memberId || record.studentId || ''),
                name: record.memberName || 'Attendance member',
                type: record.memberType || 'Students',
                class: record.classDepartment || '',
                section: record.section || 'General',
                photo: record.photo || ''
            };
            if (member.id && !registry.has(attendanceMemberKey(member))) {
                registry.set(attendanceMemberKey(member), member);
            }
        });
        return [...registry.values()];
    };
    const visibleAttendanceRecords = () => rosterReady
        ? records.filter(record => rosterMemberForAttendance(record))
        : records;
    const applyRosterFilters = () => {
        const populateOptions = (name, values, placeholder) => {
            const select = sec.querySelector(`[name="${name}"]`);
            const previousValue = select.value;
            const options = [...new Set(values.filter(Boolean))].sort((left, right) => left.localeCompare(right));
            select.replaceChildren(new Option(placeholder, ''), ...options.map(value => new Option(value, value)));
            if (options.includes(previousValue)) select.value = previousValue;
        };
        populateOptions('classDepartment', allRosterMembers.map(member => member.class), 'All Classes / Departments');
        populateOptions('section', allRosterMembers.map(member => member.section), 'All Sections');
        const { classDepartment, section } = fields();
        const filteredRoster = allRosterMembers.filter(member =>
            (!classDepartment || member.class === classDepartment)
            && (!section || member.section === section)
        );
        members.splice(0, members.length, ...filteredRoster);
        syncRegisterRosterFilters();
    };
    const connectRoster = async () => {
        const api = window.schoolPortalData;
        const identity = api?.getIdentity?.();
        if (!api || !identity) return;
        const identityKey = `${identity.schoolId}:${identity.uid}`;
        if (rosterIdentityKey === identityKey) return;
        rosterSubscriptions.forEach(unsubscribe => unsubscribe());
        rosterSubscriptions = [];
        rosterIdentityKey = identityKey;
        rosterReady = false;
        allRosterMembers = [];
        members.splice(0);
        state = {};
        renderMembers();
        const isAdmin = ['schoolAdmin', 'superAdmin', 'director', 'headTeacher'].includes(identity.role);
        const permittedSources = rosterSources.filter(source =>
            isAdmin || identity.permissions?.[source.collection]?.view === true
        );
        await Promise.all(permittedSources.map(async source => {
            try {
                const unsubscribe = await api.subscribe(source.collection, records => {
                    if (rosterIdentityKey !== identityKey) return;
                    const sourceMembers = records.map(record => memberFromRecord(record, source.type)).filter(Boolean);
                    const otherMembers = allRosterMembers.filter(member => member.type !== source.type);
                    allRosterMembers = [...otherMembers, ...sourceMembers];
                    applyRosterFilters();
                    sourceMembers.forEach(member => {
                        state[member.id] ||= initialAttendanceState(member);
                    });
                    renderMembers();
                    updateStats();
                    render();
                    renderRegister();
                });
                if (rosterIdentityKey === identityKey) rosterSubscriptions.push(unsubscribe);
                else unsubscribe();
            } catch (error) {
                console.error(`Unable to load attendance ${source.collection} roster.`, error);
                toast(`Unable to load ${source.type.toLowerCase()} for attendance.`);
            }
        }));
        rosterReady = true;
        updateStats();
        render();
        renderRegister();
    };
    window.addEventListener('school-portal-identity-ready', connectRoster);
    window.addEventListener('school-portal-identity-cleared', () => {
        rosterSubscriptions.forEach(unsubscribe => unsubscribe());
        rosterSubscriptions = [];
        rosterIdentityKey = '';
        attendanceSubscription?.();
        attendanceSubscription = null;
        attendanceIdentityKey = '';
        rosterReady = false;
        allRosterMembers = [];
        members.splice(0);
        state = {};
        records = [];
        renderMembers();
        render();
        renderRegister();
    });
    const summary = () => {
        const selected=filteredMembers();
        [...attendanceStatuses,'Unmarked'].forEach(status => {
            sec.querySelector(`[data-att-count="${status}"]`).textContent =
                status==='Unmarked'
                    ?selected.filter(member=>!state[member.id]?.status).length
                    :selected.filter(member=>state[member.id]?.status===status).length;
        });
    };
    const connectAttendanceRecords = async () => {
        const api = window.schoolPortalData;
        const identity = api?.getIdentity?.();
        if (!api || !identity || identity.permissions?.attendance?.view !== true
            && !['schoolAdmin', 'superAdmin', 'director', 'headTeacher'].includes(identity.role)) return;
        const identityKey = `${identity.schoolId}:${identity.uid}`;
        if (attendanceIdentityKey === identityKey) return;
        attendanceSubscription?.();
        attendanceIdentityKey = identityKey;
        try {
            attendanceSubscription = await api.subscribe('attendance', cloudRecords => {
                if (attendanceIdentityKey !== identityKey) return;
                records = cloudRecords.filter(record => record.deleted !== true);
                allRosterMembers.forEach(member => {
                    if(!hasUnsavedChanges||!state[member.id])state[member.id]=initialAttendanceState(member);
                });
                renderMembers();
                render();
                renderRegister();
            });
        } catch (error) {
            console.error('Unable to load attendance records from the school cloud.', error);
            toast('Attendance records could not be loaded from the cloud.');
        }
    };
    window.addEventListener('school-portal-identity-ready', connectAttendanceRecords);
    const renderMembers = () => {
        const list = sec.querySelector('[data-att-members]');
        list.replaceChildren();
        const selected=filteredMembers();
        const query=rosterSearch.value.trim().toLowerCase();
        const visible=selected.filter(member=>`${member.name} ${member.displayId} ${member.id} ${member.class} ${member.section}`.toLowerCase().includes(query));
        visible.forEach((member, index) => {
            const item = state[member.id] || initialAttendanceState(member);
            state[member.id] = item;
            const initials=member.name.split(' ').map(part=>part[0]).join('').slice(0,2).toUpperCase();
            const avatar=member.photo
                ?`<img class="attendance-member-avatar attendance-member-photo" src="${escape(member.photo)}" alt="" aria-hidden="true">`
                :`<div class="attendance-member-avatar" aria-hidden="true">${escape(initials)}</div>`;
            const row = document.createElement('div');
            row.className = 'attendance-member-row';
            row.innerHTML = `<div class="attendance-member-number">${index + 1}</div>
                <div class="attendance-member-info">${avatar}
                    <div class="attendance-member-identity"><div class="attendance-member-name">${escape(member.name)}</div><div class="attendance-member-meta">ID ${escape(member.displayId)} · ${escape(member.class)} - ${escape(member.section)}</div></div>
                </div>
                <div class="attendance-status-buttons" role="group" aria-label="Attendance status for ${escape(member.name)}">
                    ${attendanceStatuses.map(status => `<button type="button" class="attendance-status-btn ${attendanceStatusKey(status)} ${item.status === status ? 'active' : ''}" data-att-member="${escape(member.id)}" data-att-status-value="${status}" aria-pressed="${item.status === status}"><span class="attendance-status-mark" aria-hidden="true">${attendanceStatusMark(status)}</span><span>${attendanceStatusLabel(status)}</span></button>`).join('')}
                </div>
                <div class="attendance-note"><input aria-label="Remark for ${escape(member.name)}" placeholder="Remark" value="${escape(item.note)}" data-att-note="${escape(member.id)}"></div>`;
            list.appendChild(row);
        });
        if(!visible.length){
            const empty=document.createElement('div');
            empty.className='attendance-roster-empty';
            empty.textContent=query?'No roster members match your search.':'No members are available for this selection.';
            list.appendChild(empty);
        }
        rosterCount.textContent=`Showing ${visible.length} of ${selected.length} members`;
        summary();
    };
    const loadMembers = () => {
        const selectedDate=fields().date;
        const previousState=state;
        state = {};
        allRosterMembers.forEach(member => {
            state[member.id]=selectedDate===loadedAttendanceDate&&previousState[member.id]
                ?previousState[member.id]
                :initialAttendanceState(member);
        });
        if(selectedDate!==loadedAttendanceDate){
            hasUnsavedChanges=false;
            setSaveStatus('');
        }
        loadedAttendanceDate=selectedDate;
        renderMembers();
    };
    const reset = (confirmDiscard=false) => {
        if(confirmDiscard&&hasUnsavedChanges&&!confirm('Discard unsaved attendance changes?'))return false;
        editingIndex = -1;
        const defaults = {
            date: today(), academicYear: '2026/27', period: 'Term 1', memberType: 'Students',
            classDepartment: '', section: '', subject: '', teacher: ''
        };
        sec.querySelectorAll('[data-att-field]').forEach(field => { field.value = defaults[field.name] ?? ''; });
        sec.querySelector('[data-att-editing]').textContent = 'New Attendance';
        rosterSearch.value='';
        state={};
        hasUnsavedChanges=false;
        setSaveStatus('');
        applyRosterFilters();
        loadMembers();
        return true;
    };
    const updateStats = () => {
        const current = visibleAttendanceRecords().filter(record => record.date === today());
        const count = status => current.filter(record => record.status === status).length;
        const stats = {
            people: members.length,
            present: count('Present'),
            absent: count('Absent'),
            late: count('Late')
        };
        Object.entries(stats).forEach(([name, value]) => {
            sec.querySelector(`[data-att-stat="${name}"]`).textContent = value;
        });
    };
    const syncRegisterRosterFilters = () => {
        const populate = (selector, values, placeholder) => {
            const select = register.querySelector(selector);
            const previousValue = select.value;
            const options = [...new Set(values.filter(Boolean))].sort((left, right) => left.localeCompare(right));
            select.replaceChildren(new Option(placeholder, ''), ...options.map(value => new Option(value, value)));
            if (options.includes(previousValue)) select.value = previousValue;
        };
        populate('[data-att-register-class]', allRosterMembers.map(member => member.class), 'All classes');
        populate('[data-att-register-section]', allRosterMembers.map(member => member.section), 'All sections');
        const populateHistory = (selector, values, placeholder) => {
            const select = historyFilters.querySelector(selector);
            const previousValue = select.value;
            const options = [...new Set(values.filter(Boolean))].sort((left, right) => left.localeCompare(right));
            select.replaceChildren(new Option(placeholder, ''), ...options.map(value => new Option(value, value)));
            if (options.includes(previousValue)) select.value = previousValue;
        };
        populateHistory('[data-att-history-class]', allRosterMembers.map(member => member.class), 'All classes');
        populateHistory('[data-att-history-section]', allRosterMembers.map(member => member.section), 'All sections');
    };
    const renderRegister = () => {
        const month = register.querySelector('[data-att-register-month]').value || today().slice(0, 7);
        const [year, monthNumber] = month.split('-').map(Number);
        const dayCount = new Date(year, monthNumber, 0).getDate();
        const typeFilter = register.querySelector('[data-att-register-type]').value;
        const classFilter = register.querySelector('[data-att-register-class]').value;
        const sectionFilter = register.querySelector('[data-att-register-section]').value;
        const statusFilter = register.querySelector('[data-att-register-status]').value;
        const query = register.querySelector('[data-att-register-search]').value.trim().toLowerCase();
        const monthRecords = visibleAttendanceRecords().filter(record => String(record.date || '').startsWith(`${month}-`));
        const visibleMembers = allRosterMembers.filter(member => {
            if (typeFilter && member.type !== typeFilter) return false;
            if (classFilter && member.class !== classFilter) return false;
            if (sectionFilter && member.section !== sectionFilter) return false;
            if (query && !`${member.name} ${member.displayId}`.toLowerCase().includes(query)) return false;
            if (statusFilter && !monthRecords.some(record =>
                String(record.memberId || record.studentId || '') === member.id
                && record.memberType === member.type && record.status === statusFilter)) return false;
            return true;
        });
        const pageCount = Math.max(1, Math.ceil(visibleMembers.length / registerPageSize));
        registerPage = Math.min(registerPage, pageCount - 1);
        const pageMembers = visibleMembers.slice(registerPage * registerPageSize, (registerPage + 1) * registerPageSize);
        const dateKeys = Array.from({ length: dayCount }, (_, index) => {
            const date = new Date(year, monthNumber - 1, index + 1);
            return `${year}-${String(monthNumber).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`;
        });
        register.querySelector('[data-att-register-head]').innerHTML = `<tr><th>#</th><th class="attendance-register-member">Member</th><th class="attendance-register-id">Member ID</th><th class="attendance-register-type">Type</th>${dateKeys.map((date, index) => {
            const weekday = new Date(year, monthNumber - 1, index + 1).toLocaleDateString(undefined, { weekday: 'short' });
            const weekend = [0, 6].includes(new Date(year, monthNumber - 1, index + 1).getDay());
            return `<th class="${weekend ? 'is-weekend' : ''}"><span>${weekday}</span><strong>${index + 1}</strong></th>`;
        }).join('')}</tr>`;
        const getRecord = (member, date) => visibleAttendanceRecords().find(record => record.date === date
            && String(record.memberId || record.studentId || '') === member.id
            && (!record.memberType || record.memberType === member.type));
        register.querySelector('[data-att-register-table]').innerHTML = pageMembers.map((member, index) => `<tr><td>${registerPage * registerPageSize + index + 1}</td><th class="attendance-register-member"><strong>${escape(member.name)}</strong></th><td class="attendance-register-id">${escape(member.displayId)}</td><td class="attendance-register-type">${escape(member.type)}</td>${dateKeys.map((date, index) => {
            const record = getRecord(member, date);
            const status = record?.status || '';
            const statusClass = status ? `status-${attendanceStatusKey(status)}` : 'status-empty';
            const mark = { Present: 'P', Absent: 'A', Sick: 'S', Late: 'L', 'Early Leaving': 'EL', Excused: 'E' }[status] || '—';
            const weekday = new Date(year, monthNumber - 1, index + 1).getDay();
            const label = status ? `${status} on ${date}` : `Not marked on ${date}`;
            return `<td class="${[0, 6].includes(weekday) ? 'is-weekend' : ''}"><button class="attendance-register-cell ${statusClass}" type="button" data-register-member="${escape(member.id)}" data-register-date="${date}" aria-label="${escape(`${member.name}: ${label}`)}" title="${escape(`${member.name} · ${label}. Click to change.`)}">${mark}</button></td>`;
        }).join('')}</tr>`).join('');
        const markedCount = monthRecords.filter(record => visibleMembers.some(member =>
            String(record.memberId || record.studentId || '') === member.id
            && (!record.memberType || record.memberType === member.type))).length;
        register.querySelector('[data-att-register-count]').textContent = `${visibleMembers.length} members · ${markedCount} marked days`;
        registerPagination.querySelector('[data-att-register-page-count]').textContent = `${visibleMembers.length} members`;
        registerPagination.querySelector('[data-att-register-page]').textContent = `Page ${registerPage + 1} of ${pageCount}`;
        registerPagination.querySelector('[data-att-register-prev]').disabled = registerPage === 0;
        registerPagination.querySelector('[data-att-register-next]').disabled = registerPage >= pageCount - 1;
        if (!visibleMembers.length) {
            register.querySelector('[data-att-register-table]').innerHTML = `<tr><td colspan="${dayCount + 4}" class="attendance-register-empty">${allRosterMembers.length ? 'No members match these filters.' : 'No roster members are available.'}</td></tr>`;
        }
    };
    const statusClass = status => `attendance-${attendanceStatusKey(status)}`;
    const formatDate = value => value
        ? new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '—';
    const formatAttendanceTime = value => {
        if (!value) return '';
        let date;
        if (typeof value === 'string' && /^([01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)) {
            const [hour, minute, second = '0'] = value.split(':').map(Number);
            date = new Date();
            date.setHours(hour, minute, second, 0);
        } else {
            date = typeof value.toDate === 'function' ? value.toDate() : new Date(value);
        }
        return Number.isNaN(date.getTime())
            ? ''
            : date.toLocaleTimeString([], {
                hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
            });
    };
    const attendanceCheckInValue = record => record?.checkInAt || record?.checkIn || record?.timeIn;
    const attendanceCheckInTime = record => formatAttendanceTime(attendanceCheckInValue(record));
    const attendanceCheckOutTime = record => formatAttendanceTime(record?.checkOutAt || record?.checkOut || record?.timeOut);
    const attendanceRecordCheckInValue = record => attendanceCheckInValue(record)
        || (record?.date === today() && attendanceStatusHasCheckIn(record.status) ? record.createdAt : '');
    const attendanceRecordCheckInTime = record => formatAttendanceTime(attendanceRecordCheckInValue(record));
    const recordsForReportMember=member=>{
        const identifiers=new Set([member.id,member.displayId].filter(Boolean).map(String));
        return records.filter(record=>
            (!record.memberType||record.memberType===member.type)
            &&[record.memberId,record.studentId,record.memberDisplayId].filter(Boolean)
                .some(identifier=>identifiers.has(String(identifier)))
        );
    };
    const reportRecordsForCurrentSelection=()=>{
        if(!reportMember)return[];
        const year=reportYearSelect.value;
        const month=reportMonthFilter.value;
        return recordsForReportMember(reportMember)
            .filter(record=>String(record.date||'').startsWith(`${year}-`)
                &&(month===''||Number(String(record.date).slice(5,7))===Number(month)+1))
            .sort((left,right)=>String(right.date||'').localeCompare(String(left.date||'')));
    };
    const renderAttendanceReportDetails=()=>{
        if(!reportMember)return;
        const reportRecords=reportRecordsForCurrentSelection();
        reportDetailRecords.innerHTML=reportRecords.length?reportRecords.map(record=>{
            const detailStatus=record.status
                ?`<span class="attendance-badge ${statusClass(record.status)}">${escape(attendanceStatusLabel(record.status))}</span>`
                :'<span class="attendance-badge attendance-empty-status">Not marked</span>';
            return `<tr><td data-label="Date">${formatDate(record.date)}</td><td data-label="Status">${detailStatus}</td><td data-label="Class / department">${escape(record.classDepartment||'—')}</td><td data-label="Section">${escape(record.section||'—')}</td><td data-label="Period">${escape(record.period||'—')}</td><td data-label="Subject">${escape(record.subject||'—')}</td><td data-label="Officer">${escape(record.teacher||'—')}</td><td data-label="Time in">${escape(formatAttendanceTime(record.checkInAt)||'—')}</td><td data-label="Time out">${escape(formatAttendanceTime(record.checkOutAt)||'—')}</td><td data-label="Remarks">${escape(record.remarks||'—')}</td></tr>`;
        }).join(''):'<tr><td colspan="10" class="attendance-report-details-empty">No attendance records found for this period.</td></tr>';
        reportDetailCount.textContent=`${reportRecords.length} ${reportRecords.length===1?'record':'records'}`;
        const selectedYear=reportYearSelect.value;
        const selectedMonth=reportMonthFilter.value;
        const period=selectedMonth===''?`January – December ${selectedYear}`:`${reportMonthNames[Number(selectedMonth)]} ${selectedYear}`;
        const latestRecord=reportRecords[0];
        const setDocumentText=(selector,value,fallback='—')=>{reportOverlay.querySelector(selector).textContent=value||fallback};
        setDocumentText('[data-att-report-period]',period);
        setDocumentText('[data-att-report-generated]',new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'}));
        setDocumentText('[data-att-report-document-name]',reportMember.name);
        setDocumentText('[data-att-report-document-id]',reportMember.displayId);
        setDocumentText('[data-att-report-document-type]',reportMember.type);
        setDocumentText('[data-att-report-document-class]',latestRecord?.classDepartment||reportMember.class);
        setDocumentText('[data-att-report-document-section]',latestRecord?.section||reportMember.section);
        setDocumentText('[data-att-report-document-academic-year]',latestRecord?.academicYear||'—');
        setDocumentText('[data-att-report-officer-name]',reportRecords.find(record=>record.teacher)?.teacher,'');
        const principal=schoolProfile.principalName||schoolProfile.headTeacherName||schoolProfile.principal
            ||allRosterMembers.find(member=>/principal|head\s*teacher|head\s*master|head of school/i.test(member.designation)
                &&!/vice|assistant|deputy/i.test(member.designation))?.name;
        setDocumentText('[data-att-report-principal-name]',principal,'');
        reportDocumentSummary.innerHTML=`<div><span>Recorded days</span><strong>${reportRecords.length}</strong></div>${attendanceStatuses.map(status=>`<div class="status-${attendanceStatusKey(status)}"><span>${escape(attendanceStatusLabel(status))}</span><strong>${reportRecords.filter(record=>record.status===status).length}</strong></div>`).join('')}`;
    };
    const renderAttendanceReport=()=>{
        if(!reportMember)return;
        const year=Number(reportYearSelect.value);
        const yearRecords=recordsForReportMember(reportMember).filter(record=>String(record.date||'').startsWith(`${year}-`));
        const monthFilter=reportMonthFilter.value;
        const summaryRecords=monthFilter?yearRecords.filter(record=>Number(String(record.date).slice(5,7))===Number(monthFilter)+1):yearRecords;
        const byDate=new Map();
        yearRecords.forEach(record=>{if(!byDate.has(record.date))byDate.set(record.date,record)});
        reportCalendar.classList.toggle('is-month-filtered',monthFilter!=='');
        reportSummary.innerHTML=attendanceStatuses.map(status=>{
            const count=summaryRecords.filter(record=>record.status===status).length;
            return `<div class="attendance-report-total status-${attendanceStatusKey(status)}"><span>${attendanceStatusLabel(status)}</span><strong>${count}</strong></div>`;
        }).join('');
        const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
        reportMonthLabel.textContent=new Date(year,selectedReportMonth,1).toLocaleDateString(undefined,{month:'long'});
        reportOverlay.querySelector('[data-att-report-prev]').disabled=selectedReportMonth===0;
        reportOverlay.querySelector('[data-att-report-next]').disabled=selectedReportMonth===11;
        reportCalendar.innerHTML=Array.from({length:12},(_,month)=>{
            const firstWeekday=(new Date(year,month,1).getDay()+6)%7;
            const dayCount=new Date(year,month+1,0).getDate();
            const leadingDays=Array.from({length:firstWeekday},()=>'<span class="attendance-report-day empty" aria-hidden="true"></span>').join('');
            const days=Array.from({length:dayCount},(_,index)=>{
                const day=index+1;
                const date=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                const record=byDate.get(date);
                const status=record?.status||'';
                const statusKey=status?attendanceStatusKey(status):'empty';
                const label=status?attendanceStatusLabel(status):'Not marked';
                const weekend=[0,6].includes(new Date(year,month,day).getDay());
                const selected=selectedReportDate===date;
                return `<button type="button" class="attendance-report-day status-${statusKey}${weekend?' is-weekend':''}${selected?' is-selected':''}" data-att-report-date="${date}" aria-label="${escape(`${date}: ${label}`)}" aria-pressed="${selected}" title="${escape(`${date} · ${label}`)}"><span class="attendance-report-day-number">${day}</span>${status?`<span class="attendance-report-day-status" aria-hidden="true">${attendanceStatusCalendarLabel(status)}</span>`:''}</button>`;
            }).join('');
            const activeMonth=monthFilter===''?selectedReportMonth:Number(monthFilter);
            return `<section class="attendance-report-month${month===activeMonth?' is-selected':''}${monthFilter!==''&&month===Number(monthFilter)?' is-filtered':''}" data-att-report-month="${month}"><h3>${new Date(year,month,1).toLocaleDateString(undefined,{month:'long'})}</h3><div class="attendance-report-weekdays">${weekdays.map(day=>`<span>${day}</span>`).join('')}</div><div class="attendance-report-days">${leadingDays}${days}</div></section>`;
        }).join('');
        const selectedDateRecord=byDate.get(selectedReportDate);
        reportDayDetail.hidden=!selectedReportDate;
        if(selectedReportDate){
            const status=selectedDateRecord?.status||'Not marked';
            const detailStatusClass=selectedDateRecord?.status?statusClass(selectedDateRecord.status):'attendance-empty-status';
            const recordDetails=selectedDateRecord
                ?[selectedDateRecord.period,selectedDateRecord.subject,selectedDateRecord.teacher,selectedDateRecord.checkInAt?`In ${formatAttendanceTime(selectedDateRecord.checkInAt)}`:'',selectedDateRecord.checkOutAt?`Out ${formatAttendanceTime(selectedDateRecord.checkOutAt)}`:'',selectedDateRecord.remarks].filter(Boolean).map(escape).join(' · ')
                :'No attendance record has been saved for this date.';
            reportDayDetail.innerHTML=`<div><h3>${formatDate(selectedReportDate)}</h3><span class="attendance-badge ${detailStatusClass}">${escape(attendanceStatusLabel(status))}</span></div><p>${recordDetails||'No additional details recorded.'}</p>`;
        }
        if(showingAttendanceReportDetails)renderAttendanceReportDetails();
    };
    const closeAttendanceReport=()=>{
        reportOverlay.hidden=true;
        document.body.classList.remove('attendance-report-open');
        reportMember=null;
        reportReturnFocus?.focus?.();
        reportReturnFocus=null;
    };
    const openAttendanceReport=(record,trigger)=>{
        const matchedMember=rosterMemberForAttendance(record);
        const member=matchedMember||{
            id:String(record.memberId||record.studentId||record.memberDisplayId||record.memberName),
            displayId:String(record.memberDisplayId||record.memberId||record.studentId||'—'),
            name:record.memberName||'Attendance member',
            type:record.memberType||'Students',
            class:record.classDepartment||'',
            section:record.section||'',
            photo:record.photo||''
        };
        reportMember=member;
        reportRecordIndex=records.indexOf(record);
        reportOverlay.querySelector('[data-att-report-edit]').hidden =
            !sec.querySelector(`[data-action="edit"][data-index="${reportRecordIndex}"]`);
        reportOverlay.querySelector('[data-att-report-delete]').hidden =
            !sec.querySelector(`[data-action="delete"][data-index="${reportRecordIndex}"]`);
        showingAttendanceReportDetails=false;
        reportOverlay.classList.remove('is-report-details-open');
        reportDetails.hidden=true;
        reportViewButton.innerHTML='<i class="fas fa-eye" aria-hidden="true"></i> View report';
        reportViewButton.setAttribute('aria-label','View attendance report');
        reportViewButton.setAttribute('aria-expanded','false');
        reportReturnFocus=trigger;
        reportOverlay.querySelector('[data-att-report-name]').textContent=member.name;
        reportOverlay.querySelector('[data-att-report-id]').textContent=`ID ${member.displayId}`;
        reportOverlay.querySelector('[data-att-report-type]').textContent=member.type;
        const avatar=reportOverlay.querySelector('[data-att-report-avatar]');
        avatar.replaceChildren();
        if(member.photo){
            const image=document.createElement('img');
            image.src=member.photo;
            image.alt='';
            avatar.appendChild(image);
        }else{
            avatar.textContent=member.name.split(' ').map(part=>part[0]).join('').slice(0,2).toUpperCase();
        }
        const memberRecords=recordsForReportMember(member);
        const years=[...new Set([new Date().getFullYear(),...memberRecords.map(item=>Number(String(item.date||'').slice(0,4))).filter(year=>Number.isInteger(year)&&year>=1900&&year<=9999)])].sort((a,b)=>b-a);
        reportYearSelect.replaceChildren(...years.map(year=>new Option(String(year),String(year))));
        const recordYear=String(record.date||'').slice(0,4);
        reportYearSelect.value=years.includes(Number(recordYear))?recordYear:String(new Date().getFullYear());
        const recordDate=new Date(`${record.date}T00:00:00`);
        selectedReportMonth=Number.isNaN(recordDate.getTime())?new Date().getMonth():recordDate.getMonth();
        selectedReportDate=String(record.date||'').startsWith(`${reportYearSelect.value}-`)?record.date:'';
        reportMonthFilter.value=window.matchMedia('(max-width:700px)').matches?String(selectedReportMonth):'';
        renderAttendanceReport();
        reportOverlay.hidden=false;
        document.body.classList.add('attendance-report-open');
        reportOverlay.querySelector('[data-att-report-close]').focus();
    };
    reportOverlay.querySelector('[data-att-report-close]').addEventListener('click',closeAttendanceReport);
    const reportCloseScreenButton=reportOverlay.querySelector('[data-att-report-close-screen]');
    const setAttendanceReportDetailsVisible=showDetails=>{
        const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
        const dialog=reportOverlay.querySelector('.attendance-report-dialog');
        showingAttendanceReportDetails=showDetails;
        reportOverlay.classList.toggle('is-report-details-open',showDetails);
        reportDetails.hidden=!showingAttendanceReportDetails;
        reportViewButton.setAttribute('aria-expanded',String(showingAttendanceReportDetails));
        if(showingAttendanceReportDetails){
            renderAttendanceReportDetails();
            reportViewButton.innerHTML='<i class="fas fa-calendar-days" aria-hidden="true"></i> Calendar';
            reportViewButton.setAttribute('aria-label','Return to attendance calendar');
        }else{
            reportViewButton.innerHTML='<i class="fas fa-eye" aria-hidden="true"></i> View report';
            reportViewButton.setAttribute('aria-label','View attendance report');
        }
        const target=showingAttendanceReportDetails?reportDetails:reportCalendar;
        const top=dialog.scrollTop+target.getBoundingClientRect().top-dialog.getBoundingClientRect().top-12;
        dialog.scrollTo({top:Math.max(0,top),behavior});
        if(showingAttendanceReportDetails&&window.matchMedia('(max-width:700px)').matches)reportCloseScreenButton.focus({preventScroll:true});
        else if(!showingAttendanceReportDetails)reportViewButton.focus({preventScroll:true});
    };
    reportViewButton.addEventListener('click',()=>setAttendanceReportDetailsVisible(!showingAttendanceReportDetails));
    reportCloseScreenButton.addEventListener('click',closeAttendanceReport);
    const printAttendanceReport=savePdf=>{
        if(!reportMember){
            toast('Open a member report before printing.');
            return;
        }
        renderAttendanceReportDetails();
        const reportDocument=reportDetails.querySelector('.attendance-report-document');
        if(!reportDocument){
            console.error('The attendance report document is unavailable for printing.');
            toast('The attendance report could not be prepared for printing.');
            return;
        }
        const attendanceStylesheet=Array.from(document.styleSheets)
            .find(stylesheet=>stylesheet.href&&new URL(stylesheet.href).pathname.endsWith('/attendance.css'));
        if(!attendanceStylesheet){
            console.error('The attendance report stylesheet is unavailable for printing.');
            toast('The attendance report could not be prepared for printing.');
            return;
        }
        let attendanceStyles;
        try{
            attendanceStyles=Array.from(attendanceStylesheet.cssRules,rule=>rule.cssText).join('\n');
        }catch(error){
            console.error('The attendance report styles could not be loaded for printing.',error);
            toast('The attendance report could not be prepared for printing.');
            return;
        }
        const printWindow=window.open('','_blank');
        if(!printWindow){
            toast('Allow pop-ups to print attendance reports.');
            return;
        }
        const period=reportMonthFilter.value===''?reportYearSelect.value:`${reportYearSelect.value}-${String(Number(reportMonthFilter.value)+1).padStart(2,'0')}`;
        const memberId=String(reportMember?.displayId||'member').replace(/[^\w-]+/g,'-');
        const printTitle=`attendance-report-${memberId}-${period}`;
        if(savePdf)toast('Choose “Save as PDF” in the print dialog to save this report.');
        try{
            const printDocument=printWindow.document;
            printDocument.open();
            printDocument.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escape(printTitle)}</title></head><body class="attendance-report-printing"><section id="attendanceModule" class="module attendance-module"><div class="attendance-report-overlay"><section class="attendance-report-dialog"><section class="attendance-report-details"></section></section></div></section></body></html>`);
            printDocument.close();
            const styleElement=printDocument.createElement('style');
            styleElement.textContent=`${attendanceStyles}
                @page{size:A4 portrait;margin:10mm}
                @page attendance-report{size:A4 portrait;margin:10mm}
                @media print{
                    body.attendance-report-printing,
                    body.attendance-report-printing *{visibility:visible!important}
                    #attendanceModule{display:block!important;position:static!important;width:100%!important;margin:0!important;padding:0!important}
                    #attendanceModule .attendance-report-overlay{position:static!important;inset:auto!important;display:block!important;width:100%!important;margin:0!important;padding:0!important;background:#fff!important}
                    #attendanceModule .attendance-report-dialog{position:static!important;display:block!important;width:100%!important;max-width:none!important;max-height:none!important;overflow:visible!important;padding:0!important;border:0!important;background:#fff!important;box-shadow:none!important}
                    #attendanceModule .attendance-report-dialog>*:not(.attendance-report-details),
                    #attendanceModule .attendance-report-document-tools{display:none!important}
                    #attendanceModule .attendance-report-details{display:block!important;width:100%!important;margin:0!important;padding:0!important;border:0!important;background:#fff!important;page:attendance-report}
                    #attendanceModule .attendance-report-document{display:block!important;width:100%!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important}
                    #attendanceModule .attendance-report-details-wrap{max-width:none!important;overflow:visible!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details table{display:table!important;width:100%!important;min-width:0!important;table-layout:fixed!important;border-collapse:collapse!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details thead{display:table-header-group!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details tbody{display:table-row-group!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details tr{display:table-row!important;break-inside:avoid}
                    body.attendance-report-printing #attendanceModule .attendance-report-details th,
                    body.attendance-report-printing #attendanceModule .attendance-report-details td{display:table-cell!important;min-width:0;padding:4px 3px!important;font-size:6px!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details th{display:table-cell!important;min-width:0;padding:4px 3px!important;font-size:6px!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details td:before{display:none!important;content:none!important}
                    body.attendance-report-printing #attendanceModule .attendance-report-details .attendance-report-details-empty{display:table-cell!important;text-align:center}
                    body.attendance-report-printing #attendanceModule .attendance-report-document-summary{grid-template-columns:repeat(4,minmax(0,1fr))!important}
                }`;
            printDocument.head.append(styleElement);
            printDocument.querySelector('.attendance-report-details').innerHTML=reportDocument.outerHTML;
            printWindow.addEventListener('afterprint',()=>printWindow.close(),{once:true});
            printWindow.focus();
            printWindow.print();
        }catch(error){
            printWindow.close();
            console.error('The attendance report could not be printed.',error);
            toast('The print dialog could not be opened.');
        }
    };
    reportOverlay.querySelector('[data-att-report-print]').addEventListener('click',()=>printAttendanceReport(false));
    reportOverlay.querySelector('[data-att-report-save]').addEventListener('click',()=>printAttendanceReport(true));
    reportOverlay.querySelector('[data-att-report-share]').addEventListener('click',async()=>{
        const reportRecords=reportRecordsForCurrentSelection();
        const year=reportYearSelect.value;
        const month=reportMonthFilter.value;
        const period=month===''?`January – December ${year}`:`${reportMonthNames[Number(month)]} ${year}`;
        const statusSummary=attendanceStatuses.map(status=>`${attendanceStatusLabel(status)}: ${reportRecords.filter(record=>record.status===status).length}`).join(' · ');
        const reportText=[
            reportSchoolName,
            'Student Attendance Report',
            `Student: ${reportMember?.name||'—'} · ID: ${reportMember?.displayId||'—'}`,
            `Class: ${reportRecords[0]?.classDepartment||reportMember?.class||'—'} · Section: ${reportRecords[0]?.section||reportMember?.section||'—'}`,
            `Period: ${period}`,
            `Recorded days: ${reportRecords.length}`,
            statusSummary,
            '',
            ...reportRecords.map(record=>`${formatDate(record.date)} — ${attendanceStatusLabel(record.status)||'Not marked'}${record.checkInAt?` · In ${formatAttendanceTime(record.checkInAt)}`:''}${record.checkOutAt?` · Out ${formatAttendanceTime(record.checkOutAt)}`:''}`)
        ].join('\n');
        if(navigator.share){
            try{
                await navigator.share({title:`${reportSchoolName} Attendance Report`,text:reportText});
                toast('Attendance report shared.');
                return;
            }catch(error){
                if(error.name==='AbortError')return;
                console.error('The attendance report could not be shared using the system share sheet.',error);
            }
        }
        if(navigator.clipboard?.writeText){
            try{
                await navigator.clipboard.writeText(reportText);
                toast('Attendance report copied. You can paste it into a message.');
            }catch(error){
                console.error('The attendance report could not be copied for sharing.',error);
                toast('Unable to share or copy the report. Try Print or Save PDF.');
            }
            return;
        }
        toast('Sharing is unavailable in this browser. Try Print or Save PDF.');
    });
    reportOverlay.querySelector('[data-att-report-prev]').addEventListener('click',()=>{
        selectedReportMonth=Math.max(0,selectedReportMonth-1);
        reportMonthFilter.value=String(selectedReportMonth);
        selectedReportDate='';
        renderAttendanceReport();
    });
    reportOverlay.querySelector('[data-att-report-next]').addEventListener('click',()=>{
        selectedReportMonth=Math.min(11,selectedReportMonth+1);
        reportMonthFilter.value=String(selectedReportMonth);
        selectedReportDate='';
        renderAttendanceReport();
    });
    reportCalendar.addEventListener('click',event=>{
        const day=event.target.closest('[data-att-report-date]');
        if(!day)return;
        selectedReportDate=day.dataset.attReportDate;
        selectedReportMonth=Number(selectedReportDate.slice(5,7))-1;
        renderAttendanceReport();
        reportCalendar.querySelector(`[data-att-report-date="${selectedReportDate}"]`)?.focus();
    });
    reportOverlay.querySelector('[data-att-report-edit]').addEventListener('click',()=>{
        const action=sec.querySelector(`[data-action="edit"][data-index="${reportRecordIndex}"]`);
        closeAttendanceReport();
        action?.click();
    });
    reportOverlay.querySelector('[data-att-report-delete]').addEventListener('click',()=>{
        const action=sec.querySelector(`[data-action="delete"][data-index="${reportRecordIndex}"]`);
        closeAttendanceReport();
        action?.click();
    });
    reportYearSelect.addEventListener('change',()=>{
        if(!selectedReportDate.startsWith(`${reportYearSelect.value}-`))selectedReportDate='';
        renderAttendanceReport();
    });
    reportMonthFilter.addEventListener('change',()=>{
        if(reportMonthFilter.value!=='')selectedReportMonth=Number(reportMonthFilter.value);
        selectedReportDate='';
        renderAttendanceReport();
    });
    reportOverlay.querySelector('[data-att-report-download]').addEventListener('click',()=>{
        if(!reportMember)return;
        const year=Number(reportYearSelect.value);
        const month=reportMonthFilter.value;
        const memberRecords=recordsForReportMember(reportMember).filter(record=>
            String(record.date||'').startsWith(`${year}-`)
            &&(month===''||Number(String(record.date).slice(5,7))===Number(month)+1)
        );
        const recordsByDate=new Map();
        memberRecords.forEach(record=>{if(!recordsByDate.has(record.date))recordsByDate.set(record.date,record)});
        const months=month===''?Array.from({length:12},(_,index)=>index):[Number(month)];
        const rows=[['Date','Member ID','Member Name','Member Type','Academic Year','Status','Class / Department','Section','Period','Subject','Officer','Check In','Check Out','Remarks']];
        months.forEach(monthIndex=>{
            const dayCount=new Date(year,monthIndex+1,0).getDate();
            for(let day=1;day<=dayCount;day++){
                const date=`${year}-${String(monthIndex+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                const record=recordsByDate.get(date);
                rows.push([date,reportMember.displayId,reportMember.name,reportMember.type,record?.academicYear||'',record?.status||'Not marked',record?.classDepartment||reportMember.class||'',record?.section||reportMember.section||'',record?.period||'',record?.subject||'',record?.teacher||'',formatAttendanceTime(record?.checkInAt),formatAttendanceTime(record?.checkOutAt),record?.remarks||'']);
            }
        });
        const csv=rows.map(row=>row.map(value=>{
            const text=String(value??'');
            const safeText=/^[\t\r=+\-@]/.test(text)?`'${text}`:text;
            return `"${safeText.replace(/"/g,'""')}"`;
        }).join(',')).join('\n');
        const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
        const link=document.createElement('a');
        const memberFileName=String(reportMember.displayId||reportMember.name).replace(/[^\w-]+/g,'-');
        link.href=url;
        link.download=`attendance-report-${memberFileName}-${year}${month===''?'':`-${String(Number(month)+1).padStart(2,'0')}`}.csv`;
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        toast(`Attendance report downloaded for ${month===''?year:reportMonthNames[Number(month)]}.`);
    });
    reportOverlay.addEventListener('click',event=>{if(event.target===reportOverlay)closeAttendanceReport()});
    reportOverlay.addEventListener('keydown',event=>{
        if(event.key==='Escape'){event.preventDefault();closeAttendanceReport();return}
        if(event.key!=='Tab')return;
        const focusable=[...reportOverlay.querySelectorAll('button,select')].filter(element=>!element.disabled&&element.getClientRects().length>0&&!element.closest('[hidden]'));
        const first=focusable[0];
        const last=focusable[focusable.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });
    const filteredHistoryMembers = () => {
        const query = sec.querySelector('[data-att-search]').value.trim().toLowerCase();
        const status = sec.querySelector('[data-att-status]').value;
        const type = historyFilters.querySelector('[data-att-history-type]').value;
        const className = historyFilters.querySelector('[data-att-history-class]').value;
        const section = historyFilters.querySelector('[data-att-history-section]').value;
        const currentDate = today();
        return attendanceRegistryMembers().filter(member => {
            const todayRecord = attendanceRecordForMember(member, currentDate);
            const matchesQuery = `${member.name} ${member.displayId} ${member.id} ${member.type} ${member.class} ${member.section} ${todayRecord?.remarks || ''}`
                .toLowerCase().includes(query);
            return matchesQuery
                && (!status || todayRecord?.status === status)
                && (!type || member.type === type)
                && (!className || member.class === className)
                && (!section || member.section === section);
        });
    };
    const updateHistoryActiveFilters = () => {
        const search = sec.querySelector('[data-att-search]').value.trim();
        const status = sec.querySelector('[data-att-status]').value;
        const filters = [
            ['search', search && `Search: ${search}`],
            ['status', status && `Status: ${attendanceStatusLabel(status)}`],
            ['type', historyFilters.querySelector('[data-att-history-type]').value && `Type: ${historyFilters.querySelector('[data-att-history-type]').value}`],
            ['class', historyFilters.querySelector('[data-att-history-class]').value && `Class: ${historyFilters.querySelector('[data-att-history-class]').value}`],
            ['section', historyFilters.querySelector('[data-att-history-section]').value && `Section: ${historyFilters.querySelector('[data-att-history-section]').value}`]
        ].filter(([, label]) => label);
        historyActiveFilters.innerHTML = filters.map(([key, label]) => `<button type="button" data-att-history-clear="${key}" aria-label="Remove ${escape(label)} filter">${escape(label)} <i class="fas fa-xmark" aria-hidden="true"></i></button>`).join('');
        historyActiveFilters.hidden = filters.length === 0;
    };
    historyActiveFilters.addEventListener('click', event => {
        const clearButton = event.target.closest('[data-att-history-clear]');
        if (!clearButton) return;
        const selectors = {
            search: '[data-att-search]',
            status: '[data-att-status]',
            type: '[data-att-history-type]',
            class: '[data-att-history-class]',
            section: '[data-att-history-section]'
        };
        const field = sec.querySelector(selectors[clearButton.dataset.attHistoryClear]);
        if (field) field.value = '';
        historyPage = 0;
        render();
    });
    let isApplyingQuickStatus=false;
    const updateQuickStatusButtons=()=>{
        historyQuickFilters.querySelectorAll('[data-att-quick-status]').forEach(button=>{
            button.disabled=isApplyingQuickStatus;
            button.classList.toggle('is-selection-empty',selectedAttendanceMemberKeys.size===0);
        });
        sec.querySelectorAll('[data-att-history-select]').forEach(checkbox=>{
            checkbox.disabled=isApplyingQuickStatus;
        });
    };
    const render = () => {
        selectedAttendanceMemberKeys.clear();
        const filtered = filteredHistoryMembers();
        updateHistoryActiveFilters();
        const pageCount = Math.max(1, Math.ceil(filtered.length / historyPageSize));
        historyPage = Math.min(historyPage, pageCount - 1);
        const pageMembers = filtered.slice(historyPage * historyPageSize, (historyPage + 1) * historyPageSize);
        const todayDate = today();
        sec.querySelector('[data-att-table]').innerHTML = pageMembers.map((member, row) => {
            const todayRecord = attendanceRecordForMember(member, todayDate);
            const latestRecord = recordsForReportMember(member)
                .sort((left, right) => String(right.date || '').localeCompare(String(left.date || '')))[0];
            const recordIndex = todayRecord ? records.indexOf(todayRecord) : -1;
            const displayId = member.displayId || member.id || '—';
            const initials = String(member.name || '').split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
            const photo=member?.photo
                ?`<img class="attendance-person-avatar attendance-person-photo" src="${escape(member.photo)}" alt="" aria-hidden="true">`
                :`<span class="attendance-person-avatar">${escape(initials)}</span>`;
            const todayStatus = todayRecord?.status || '';
            const checkInTime = attendanceRecordCheckInTime(todayRecord);
            const checkOutTime = attendanceCheckOutTime(todayRecord);
            const statusBadge = todayStatus
                ? `<span class="attendance-badge ${statusClass(todayStatus)}">${escape(attendanceStatusLabel(todayStatus))}</span>`
                : '<span class="attendance-badge attendance-empty-status">Not marked</span>';
            const mobileContext = [member.type, member.class, member.section && member.section !== 'General' ? member.section : '']
                .filter(Boolean).join(' · ');
            const memberKey = attendanceMemberKey(member);
            const reportRecord = todayRecord || latestRecord || {
                memberId: member.id,
                memberDisplayId: member.displayId,
                memberName: member.name,
                memberType: member.type,
                classDepartment: member.class,
                section: member.section,
                date: todayDate
            };
            const reportIndex = records.indexOf(reportRecord);
            const actions = todayRecord
                ? `<button class="attendance-action attendance-edit" data-action="edit" data-index="${recordIndex}">Edit</button><button class="attendance-action attendance-delete" data-action="delete" data-index="${recordIndex}">Delete</button>`
                : '';
            const label = todayStatus ? attendanceStatusLabel(todayStatus) : 'Not marked';
            return `<tr class="attendance-history-row"><td data-label="#"><span class="attendance-history-index">${historyPage * historyPageSize + row + 1}</span></td><td data-label="Member"><div class="attendance-history-member-content"><input type="checkbox" class="attendance-history-row-select" data-att-history-select="${escape(memberKey)}" aria-label="Select ${escape(member.name)}"><button type="button" class="attendance-person attendance-history-toggle" data-attendance-report-member="${escape(memberKey)}" data-report-index="${reportIndex}" aria-label="Open attendance report for ${escape(member.name)}, ${formatDate(todayDate)}, ${escape(label)}, ID ${escape(displayId)}, ${escape(mobileContext)}">${photo}<span class="attendance-history-identity"><span class="attendance-history-mobile-summary"><time datetime="${todayDate}"><i class="fas fa-calendar-day" aria-hidden="true"></i>${formatDate(todayDate)}</time>${statusBadge}</span><span class="attendance-history-name-row"><strong>${escape(member.name)}</strong><small class="attendance-history-mobile-id">ID ${escape(displayId)}</small></span><small class="attendance-history-mobile-context">${escape(mobileContext)}</small><small class="attendance-history-mobile-times">In ${escape(checkInTime || '—')} · Out ${escape(checkOutTime || '—')}</small></span></button></div></td><td class="attendance-record-detail attendance-record-id" data-label="Member ID">${escape(displayId)}</td><td class="attendance-record-detail" data-label="Type">${escape(member.type)}</td><td class="attendance-record-detail" data-label="Date">${formatDate(todayDate)}</td><td class="attendance-record-detail" data-label="Time in">${escape(checkInTime || '—')}</td><td class="attendance-record-detail" data-label="Time out">${escape(checkOutTime || '—')}</td><td class="attendance-record-detail" data-label="Class / Department">${escape(member.class || todayRecord?.classDepartment || '—')}</td><td class="attendance-record-detail" data-label="Section">${escape(member.section || todayRecord?.section || '—')}</td><td class="attendance-record-detail" data-label="Subject">${escape(todayRecord?.subject || '—')}</td><td class="attendance-record-detail" data-label="Officer">${escape(todayRecord?.teacher || '—')}</td><td class="attendance-record-detail" data-label="Status">${statusBadge}</td><td class="attendance-record-detail" data-label="Remarks">${escape(todayRecord?.remarks || '—')}</td><td class="attendance-record-detail" data-label="Actions"><div class="attendance-row-actions"><button class="attendance-action attendance-view" data-attendance-report-member="${escape(memberKey)}" data-report-index="${reportIndex}">View report</button>${actions}</div></td></tr>`;
        }).join('');
        updateQuickStatusButtons();
        const emptyState = sec.querySelector('[data-att-empty]');
        emptyState.textContent = 'No attendance members match these filters.';
        emptyState.style.display = filtered.length ? 'none' : 'block';
        historyPagination.querySelector('[data-att-history-count]').textContent = `${filtered.length} members`;
        historyHeadingCount.textContent = `${filtered.length} members`;
        historyPagination.querySelector('[data-att-history-page]').textContent = `Page ${historyPage + 1} of ${pageCount}`;
        historyPagination.querySelector('[data-att-history-prev]').disabled = historyPage === 0;
        historyPagination.querySelector('[data-att-history-next]').disabled = historyPage >= pageCount - 1;
        updateStats();
    };
    window.addEventListener('school-portal-attendance-record-updated', event => {
        const record = event.detail?.record;
        if (!record?.id || !record.date) return;
        const identifiers = [record.memberId, record.studentId, record.memberDisplayId]
            .filter(Boolean).map(String);
        const existingIndex = records.findIndex(item => item.id === record.id
            || (item.date === record.date
                && (!item.memberType || item.memberType === record.memberType)
                && [item.memberId, item.studentId, item.memberDisplayId].filter(Boolean).map(String)
                    .some(identifier => identifiers.includes(identifier))));
        if (existingIndex >= 0) records[existingIndex] = { ...records[existingIndex], ...record };
        else records.unshift(record);
        render();
        renderRegister();
    });
    const applyQuickAttendanceStatus = status =>
        applyQuickAttendanceStatusForDate(status, [...selectedAttendanceMemberKeys], today());
    const applyQuickAttendanceStatusForDate = async (status, selectedMemberKeys, date) => {
        const selectedMembers = selectedMemberKeys
            .map(memberKey => attendanceRegistryMembers().find(member => attendanceMemberKey(member) === memberKey))
            .filter(Boolean)
            .map(member => ({ member, record: attendanceRecordForMember(member, date) || {} }));
        if (!selectedMembers.length) return;
        const recordedAt = new Date();
        const recordedAtIso = recordedAt.toISOString();
        const savedRecords = selectedMembers.map(({ member, record }) => {
            const existing = attendanceRecordForMember(member, date);
            const savedStatus = statusForAttendanceTime(
                status, date, attendanceRecordCheckInValue(existing) || recordedAt
            );
            return {
                ...(existing || {}),
                id: existing?.id || `ATT-${date}-${encodeURIComponent(member.id)}`,
                memberId: member.id,
                memberDisplayId: member.displayId,
                ...(member.type === 'Students' ? { studentId: member.id } : {}),
                memberName: member.name,
                memberType: member.type,
                date,
                academicYear: existing?.academicYear || record.academicYear || '',
                period: existing?.period || record.period || '',
                classDepartment: member.class || record.classDepartment || '',
                section: member.section || record.section || '',
                subject: existing?.subject || record.subject || 'General',
                teacher: existing?.teacher || record.teacher || 'Attendance Officer',
                status: savedStatus,
                ...(date === today() && attendanceStatusHasCheckIn(savedStatus) && !attendanceRecordCheckInTime(existing)
                    ? { checkInAt: recordedAtIso }
                    : {}),
                remarks: existing?.remarks || '',
                createdAt: existing?.createdAt || recordedAtIso
            };
        });
        isApplyingQuickStatus = true;
        updateQuickStatusButtons();
        try {
            const api = window.schoolPortalData;
            if (api?.getIdentity?.()) {
                if (typeof api.saveRecord !== 'function') throw new Error('Cloud attendance saving is unavailable.');
                await Promise.all(savedRecords.map(record => api.saveRecord('attendance', record.id, record)));
                void api.sync?.();
            } else {
                localStorage.setItem(key, JSON.stringify([
                    ...savedRecords,
                    ...records.filter(record => !savedRecords.some(saved =>
                        record.date === saved.date
                        && [record.memberId, record.studentId, record.memberDisplayId].filter(Boolean).map(String)
                            .some(identifier => identifier === saved.memberId || identifier === saved.memberDisplayId)
                        && (!record.memberType || record.memberType === saved.memberType)
                    ))
                ]));
            }
            records = [
                ...savedRecords,
                ...records.filter(record => !savedRecords.some(saved =>
                    record.date === saved.date
                    && [record.memberId, record.studentId, record.memberDisplayId].filter(Boolean).map(String)
                        .some(identifier => identifier === saved.memberId || identifier === saved.memberDisplayId)
                    && (!record.memberType || record.memberType === saved.memberType)
                ))
            ];
            selectedAttendanceMemberKeys.clear();
            render();
            renderRegister();
            const appliedStatuses = [...new Set(savedRecords.map(record => attendanceStatusLabel(record.status)))].join(', ');
            toast(`${appliedStatuses} applied to ${savedRecords.length} member${savedRecords.length === 1 ? '' : 's'} on ${formatDate(date)}.`);
        } catch (error) {
            console.error('Selected attendance members could not be updated for the chosen date.', error);
            toast(error.message || 'Attendance could not be saved for the selected date. Check your access and try again.');
        } finally {
            isApplyingQuickStatus = false;
            updateQuickStatusButtons();
        }
    };
    const open = () => {
        sec.querySelector('[data-att-editor]').classList.add('is-open');
        sec.querySelector('[data-att-editor]').scrollIntoView({ behavior: 'smooth' });
    };
    register.querySelector('[data-att-register-month]').value = today().slice(0, 7);
    syncRegisterRosterFilters();
    historyFilters.addEventListener('input', () => {
        historyPage = 0;
        render();
    });
    historyFilters.addEventListener('change', () => {
        historyPage = 0;
        render();
    });
    sec.querySelector('[data-att-search]').addEventListener('input', () => { historyPage = 0; });
    sec.querySelector('[data-att-status]').addEventListener('change', () => { historyPage = 0; });
    historyPagination.querySelector('[data-att-history-prev]').addEventListener('click', () => {
        historyPage = Math.max(0, historyPage - 1);
        render();
    });
    historyPagination.querySelector('[data-att-history-next]').addEventListener('click', () => {
        historyPage += 1;
        render();
    });
    historyPagination.querySelector('[data-att-history-page-size]').addEventListener('change', event => {
        historyPageSize = Number(event.target.value);
        historyPage = 0;
        render();
    });
    register.addEventListener('input', event => {
        if (event.target.matches('[data-att-register-search]')) {
            registerPage = 0;
            renderRegister();
        }
    });
    register.addEventListener('change', () => {
        registerPage = 0;
        renderRegister();
    });
    registerPagination.querySelector('[data-att-register-prev]').addEventListener('click', () => {
        registerPage = Math.max(0, registerPage - 1);
        renderRegister();
    });
    registerPagination.querySelector('[data-att-register-next]').addEventListener('click', () => {
        registerPage += 1;
        renderRegister();
    });
    registerPagination.querySelector('[data-att-register-page-size]').addEventListener('change', event => {
        registerPageSize = Number(event.target.value);
        registerPage = 0;
        renderRegister();
    });
    register.addEventListener('click', async event => {
        const button = event.target.closest('[data-register-date]');
        if (!button) return;
        const member = allRosterMembers.find(item => item.id === button.dataset.registerMember);
        if (!member) return;
        const date = button.dataset.registerDate;
        const existing = records.find(record => record.date === date
            && String(record.memberId || record.studentId || '') === member.id
            && (!record.memberType || record.memberType === member.type));
        const statuses = attendanceStatuses;
        const currentStatus = existing?.status || '';
        const nextIndex = statuses.indexOf(currentStatus) + 1;
        const nextStatus = nextIndex >= statuses.length ? '' : statuses[nextIndex];
        button.disabled = true;
        try {
            const api = window.schoolPortalData;
            if (nextStatus) {
                const recordedAt = new Date();
                const recordedAtIso = recordedAt.toISOString();
                const savedStatus = statusForAttendanceTime(
                    nextStatus, date, attendanceRecordCheckInValue(existing) || recordedAt
                );
                const record = {
                    ...(existing || {}),
                    id: existing?.id || `ATT-${date}-${encodeURIComponent(member.id)}`,
                    memberId: member.id,
                    memberDisplayId: member.displayId,
                    ...(member.type === 'Students' ? { studentId: member.id } : {}),
                    memberName: member.name,
                    memberType: member.type,
                    date,
                    classDepartment: member.class,
                    section: member.section,
                    subject: existing?.subject || 'General',
                    teacher: existing?.teacher || 'Attendance Officer',
                    status: savedStatus,
                    ...(date === today() && attendanceStatusHasCheckIn(savedStatus) && !attendanceRecordCheckInTime(existing)
                        ? { checkInAt: recordedAtIso }
                        : {}),
                    remarks: existing?.remarks || '',
                    createdAt: existing?.createdAt || recordedAtIso
                };
                if (api?.getIdentity?.()) {
                    if (typeof api.saveRecord !== 'function') throw new Error('Cloud attendance saving is unavailable.');
                    await api.saveRecord('attendance', record.id, record);
                    void api.sync?.();
                } else {
                    records = records.filter(item => !(item.date === date
                        && String(item.memberId || item.studentId || '') === member.id
                        && (!item.memberType || item.memberType === member.type)));
                    records.unshift(record);
                    localStorage.setItem(key, JSON.stringify(records));
                }
                records = records.filter(item => !(item.date === date
                    && String(item.memberId || item.studentId || '') === member.id
                    && (!item.memberType || item.memberType === member.type)));
                records.unshift(record);
            } else if (existing) {
                if (api?.getIdentity?.()) {
                    if (typeof api.deleteRecord !== 'function') throw new Error('Cloud attendance deletion is unavailable.');
                    await api.deleteRecord('attendance', existing.id);
                    void api.sync?.();
                } else {
                    records = records.filter(item => item.id !== existing.id);
                    localStorage.setItem(key, JSON.stringify(records));
                }
                records = records.filter(item => item.id !== existing.id);
            }
            render();
            renderRegister();
        } catch (error) {
            console.error('Monthly attendance could not be updated.', error);
            toast(error.message || 'Attendance could not be updated. Check your access and try again.');
        } finally {
            button.disabled = false;
        }
    });
    sec.querySelector('[data-att-new]').addEventListener('click', () => { if(reset(true))open(); });
    attendanceScannerButton.addEventListener('click', () => {
        if (typeof window.openSchoolPortalQrAttendanceScanner !== 'function') {
            console.error('The QR and face attendance scanner is unavailable.');
            toast('The QR and face attendance scanner is unavailable. Reload the portal and try again.');
            return;
        }
        window.openSchoolPortalQrAttendanceScanner('attendanceModule');
    });
    sec.querySelector('[data-att-close]').addEventListener('click', () => {
        if(hasUnsavedChanges&&!confirm('Discard unsaved attendance changes and close?'))return;
        sec.querySelector('[data-att-editor]').classList.remove('is-open');
        editingIndex = -1;
    });
    sec.querySelector('[data-att-reset]').addEventListener('click', () => {
        if(reset(true))toast('Attendance form reset.');
    });
    sec.querySelectorAll('[data-att-field]').forEach(field => field.addEventListener('change', () => {
        if (field.name === 'memberType') loadMembers();
        if (field.name === 'date' && field.value !== loadedAttendanceDate) {
            if(hasUnsavedChanges&&!confirm('Discard unsaved attendance changes and load another date?')){
                field.value=loadedAttendanceDate;
                return;
            }
            loadMembers();
        }
    }));
    todayButton.addEventListener('click',()=>{
        const nextDate=today();
        if(nextDate===loadedAttendanceDate)return;
        if(hasUnsavedChanges&&!confirm('Discard unsaved attendance changes and load today?'))return;
        attendanceDateInput.value=nextDate;
        loadMembers();
    });
    ['classDepartment', 'section'].forEach(name => {
        sec.querySelector(`[name="${name}"]`).addEventListener('change', () => {
            applyRosterFilters();
            loadMembers();
        });
    });
    rosterSearch.addEventListener('input',renderMembers);
    sec.querySelector('[data-att-members]').addEventListener('click', event => {
        const button = event.target.closest('[data-att-member]');
        if (!button) return;
        const { attMember: memberId, attStatusValue: status } = button.dataset;
        if (!state[memberId]) return;
        state[memberId].status = status;
        button.closest('.attendance-status-buttons').querySelectorAll('[data-att-member]').forEach(option => {
            const selected = option.dataset.attStatusValue === status;
            option.classList.toggle('active', selected);
            option.setAttribute('aria-pressed', String(selected));
        });
        markUnsaved();
        summary();
    });
    sec.querySelector('[data-att-members]').addEventListener('input', event => {
        const input = event.target.closest('[data-att-note]');
        if (input) {
            state[input.dataset.attNote].note = input.value;
            markUnsaved();
        }
    });
    sec.querySelectorAll('[data-att-all]').forEach(button => button.addEventListener('click', () => {
        filteredMembers().forEach(member => {
            state[member.id] ||= initialAttendanceState(member);
            state[member.id].status=button.dataset.attAll;
        });
        markUnsaved();
        renderMembers();
    }));
    const saveButton=sec.querySelector('[data-att-save]');
    saveButton.addEventListener('click', async () => {
        const data = fields();
        if (!data.date) return toast('Please select the attendance date.');
        const selected = editingIndex >= 0
            ? [rosterMemberForAttendance(records[editingIndex])].filter(Boolean)
            : filteredMembers();
        if (!selected.length) {
            setSaveStatus('No members to save');
            return toast('No roster members are available for this selection.');
        }
        const unmarked=selected.filter(member=>!state[member.id]?.status);
        if(unmarked.length){
            setSaveStatus(`${unmarked.length} member${unmarked.length===1?'':'s'} still unmarked`);
            return toast(`Mark attendance for all ${unmarked.length} unmarked member${unmarked.length===1?'':'s'} before saving.`);
        }
        saveButton.disabled=true;
        setSaveStatus('Saving…');
        const recordedAt = new Date();
        const recordedAtIso = recordedAt.toISOString();
        const savedRecords = selected.map(member => {
            const item = state[member.id];
            const existing = attendanceRecordForMember(member,data.date);
            const savedStatus = statusForAttendanceTime(
                item.status, data.date, attendanceRecordCheckInValue(existing) || recordedAt
            );
            const record = {
                ...(existing || {}),
                id: existing?.id || `ATT-${Date.now()}-${member.id}`,
                memberId: member.id,
                memberDisplayId: member.displayId,
                ...(member.type === 'Students' ? { studentId: member.id } : {}),
                memberName: member.name,
                memberType: member.type,
                date: data.date,
                academicYear: data.academicYear,
                period: data.period,
                classDepartment: member.type === 'Students' ? member.class : data.classDepartment,
                section: member.type === 'Students' ? member.section : data.section,
                subject: data.subject || 'General',
                teacher: data.teacher || 'Attendance Officer',
                status: savedStatus,
                ...(data.date === today() && attendanceStatusHasCheckIn(savedStatus) && !attendanceRecordCheckInTime(existing)
                    ? { checkInAt: recordedAtIso }
                    : {}),
                remarks: item.note || '',
                createdAt: recordedAtIso
            };
            return record;
        });
        try {
            const api = window.schoolPortalData;
            if (api?.getIdentity?.()) {
                if (typeof api.saveRecord !== 'function') throw new Error('Cloud attendance saving is unavailable.');
                await Promise.all(savedRecords.map(record => api.saveRecord('attendance', record.id, record)));
                void api.sync?.();
            } else {
                records = records.filter(existing => !savedRecords.some(record=>
                    existing.id===record.id || (existing.date===record.date
                    && [existing.memberId,existing.studentId,existing.memberDisplayId].filter(Boolean).map(String)
                        .some(identifier=>identifier===record.memberId||identifier===record.memberDisplayId)
                    && (!existing.memberType||existing.memberType===record.memberType))));
                records.unshift(...savedRecords);
                localStorage.setItem(key, JSON.stringify(records));
            }
            if(api?.getIdentity?.()){
                records=records.filter(existing=>!savedRecords.some(record=>
                    existing.id===record.id || (existing.date===record.date
                    && [existing.memberId,existing.studentId,existing.memberDisplayId].filter(Boolean).map(String)
                        .some(identifier=>identifier===record.memberId||identifier===record.memberDisplayId)
                    && (!existing.memberType||existing.memberType===record.memberType))));
                records.unshift(...savedRecords);
            }
            render();
            renderRegister();
            hasUnsavedChanges=false;
            setSaveStatus(`Saved ${new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}`);
            toast('Attendance saved and queued for cloud sync.');
            sec.querySelector('[data-att-editor]').classList.remove('is-open');
            editingIndex = -1;
        } catch (error) {
            console.error('Attendance was not saved to school records.', error);
            setSaveStatus('Save failed — try again');
            toast(error.message || 'Attendance could not be saved. Check your access and try again.');
        } finally {
            saveButton.disabled=false;
        }
    });
    sec.querySelector('[data-att-search]').addEventListener('input',render);sec.querySelector('[data-att-status]').addEventListener('change',render);sec.querySelector('[data-att-print]').addEventListener('click',()=>window.print());sec.querySelector('[data-att-export]').addEventListener('click',()=>{if(!records.length)return toast('No attendance records available.');const rows=[['Member ID','Member Name','Member Type','Date','Academic Year','Period','Class / Department','Section','Subject','Officer','Status','Check In','Check Out','Remarks'],...records.map(record=>[record.memberDisplayId || record.memberId,record.memberName,record.memberType,record.date,record.academicYear,record.period,record.classDepartment,record.section,record.subject,record.teacher,record.status,record.checkInAt || '',record.checkOutAt || '',record.remarks])];const csv=rows.map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='school-attendance-records.csv';link.click();URL.revokeObjectURL(url);toast('Attendance exported successfully.')});
    const attendanceHistoryTable=sec.querySelector('[data-att-table]');
    attendanceHistoryTable.addEventListener('change',event=>{
        const checkbox=event.target.closest('[data-att-history-select]');
        if(!checkbox)return;
        const memberKey = checkbox.dataset.attHistorySelect;
        if (checkbox.checked) selectedAttendanceMemberKeys.add(memberKey);
        else selectedAttendanceMemberKeys.delete(memberKey);
        updateQuickStatusButtons();
    });
    attendanceHistoryTable.addEventListener('click', async event => {
        const reportTrigger=event.target.closest('[data-attendance-report-member]');
        if(reportTrigger){
            const member = attendanceRegistryMembers().find(item =>
                attendanceMemberKey(item) === reportTrigger.dataset.attendanceReportMember);
            if (!member) return;
            const record = records[Number(reportTrigger.dataset.reportIndex)] || {
                memberId: member.id,
                memberDisplayId: member.displayId,
                memberName: member.name,
                memberType: member.type,
                classDepartment: member.class,
                section: member.section,
                date: today()
            };
            openAttendanceReport(record,reportTrigger);
            return;
        }
        const button = event.target.closest('[data-action]');
        if (!button) return;
        const index = Number(button.dataset.index);
        const record = records[index];
        if (!record) return;
        if (button.dataset.action === 'delete') {
            if (!confirm(`Delete attendance record for ${record.memberName}?`)) return;
            try {
                const api = window.schoolPortalData;
                if (api?.getIdentity?.() && api.deleteRecord) {
                    await api.deleteRecord('attendance', record.id);
                    void api.sync?.();
                } else {
                    records.splice(index, 1);
                    localStorage.setItem(key, JSON.stringify(records));
                }
                records = records.filter(item => item.id !== record.id);
                render();
                renderRegister();
                toast('Attendance record deleted.');
            } catch (error) {
                console.error('Attendance record could not be deleted from school records.', error);
                toast('Attendance record could not be deleted. Check your access and try again.');
            }
            return;
        }
        if (button.dataset.action === 'view') {
            openAttendanceReport(record,button);
            return;
        }
        if(hasUnsavedChanges&&!confirm('Discard unsaved attendance changes and edit this record?'))return;
        editingIndex = index;
        sec.querySelectorAll('[data-att-field]').forEach(field => {
            if (record[field.name] !== undefined) field.value = record[field.name];
        });
        applyRosterFilters();
        state = {};
        rosterSearch.value='';
        hasUnsavedChanges=false;
        setSaveStatus('');
        const member = rosterMemberForAttendance(record);
        if (member) state[member.id] = { status: record.status, note: record.remarks || '' };
        loadedAttendanceDate=fields().date;
        open();
        renderMembers();
        sec.querySelector('[data-att-editing]').textContent = 'Editing Attendance';
    });
    reset();
    render();
    renderRegister();
    void connectRoster();
    void connectAttendanceRecords();
    return sec;
}
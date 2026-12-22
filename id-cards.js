function createIDCardsModule(category) {
    const sec = document.createElement('section');
    sec.className = 'module id-cards-module';
    sec.id = 'idCardsModule';
    sec.innerHTML = `
        <button class="idc-btn idc-btn-primary" type="button" data-idc-new><i class="fas fa-plus"></i> New ID</button>
        <div class="report-cards-stats" aria-label="ID card summary"><div><span>Total ID Cards</span><strong data-idc-stat="total">0</strong><i class="fas fa-id-card"></i></div><div><span>Active</span><strong data-idc-stat="active">0</strong><i class="fas fa-circle-check"></i></div><div><span>Expired</span><strong data-idc-stat="expired">0</strong><i class="fas fa-clock"></i></div><div><span>Inactive / Lost / Replaced</span><strong data-idc-stat="inactive">0</strong><i class="fas fa-ban"></i></div></div>
        <div class="idc-editor hidden" data-idc-editor>
            <section class="idc-panel idc-form"><div class="idc-form-heading"><div class="idc-heading-left"><div class="idc-section-icon"><i class="fas fa-id-badge"></i></div><div><h3>Member ID Entry Form</h3><p class="idc-subtitle">Create identification cards for every school member</p></div></div><div><span class="idc-badge" data-idc-editing>New Record</span> <button class="idc-btn idc-btn-light" type="button" data-idc-close>Close</button></div></div>
                <div class="idc-fields"><div class="idc-field"><label>Member Type</label><select name="memberType" data-idc-field><option>Student</option><option>Teacher</option><option>Staff</option><option>Administrator</option><option>Principal / Headteacher</option><option>Driver</option><option>Security</option><option>Librarian</option><option>Other</option></select></div><div class="idc-field"><label for="idcMemberRecordSelect">Select member ID</label><select id="idcMemberRecordSelect" data-idc-member-record><option value="">Select a member type first</option></select></div><div class="idc-field"><label>Full Name</label><input name="memberName" data-idc-field></div><div class="idc-field"><label>Member ID / Admission No.</label><input name="memberId" data-idc-field></div><div class="idc-field"><label>Designation / Role</label><input name="designation" data-idc-field></div><div class="idc-field"><label>Department / Class</label><input name="department" data-idc-field></div><div class="idc-field"><label>House / Division</label><input name="division" data-idc-field></div><div class="idc-field"><label>Valid Until</label><input name="validUntil" type="date" data-idc-field></div><div class="idc-field"><label>Emergency Contact</label><input name="emergency" data-idc-field></div><div class="idc-field"><label>Member Photo</label><label class="idc-upload"><i class="fas fa-camera"></i> Upload Photo<input type="file" accept="image/*" data-idc-photo></label></div><div class="idc-field"><label>School Logo</label><label class="idc-upload"><i class="fas fa-school"></i> Upload Logo<input type="file" accept="image/*" data-idc-logo></label></div><div class="idc-field"><label>Card Status</label><select name="status" data-idc-field><option>Active</option><option>Inactive</option><option>Expired</option><option>Lost</option><option>Replaced</option></select></div><div class="idc-field"><label>Primary Colour</label><input name="primary" type="color" value="#071b3a" data-idc-field></div><div class="idc-field"><label>Secondary Colour</label><input name="secondary" type="color" value="#1459d9" data-idc-field></div><div class="idc-field idc-full"><label>School Name</label><input name="schoolName" data-idc-field></div><div class="idc-field idc-full"><label>School Address</label><input name="schoolAddress" data-idc-field></div></div>
                <div class="idc-form-actions"><button class="idc-btn idc-btn-light" type="button" data-idc-clear>Clear</button><button class="idc-btn idc-btn-primary" type="button" data-idc-save><i class="fas fa-save"></i> Save Member ID</button></div>
            </section>
            <section class="idc-panel"><div class="idc-panel-heading idc-preview-head"><div class="idc-heading-left"><div class="idc-section-icon"><i class="fas fa-eye"></i></div><div><h3>Live ID Card Preview</h3><p class="idc-subtitle">Front + Back • Premium Universal School Card</p></div></div><button class="idc-btn idc-btn-light" type="button" data-idc-toggle>Hide Preview</button></div><div class="idc-preview-area" data-idc-preview><div class="id-card" data-idc-front><div class="idc-card-content"><div class="idc-school-head"><img class="idc-logo" data-idc-front-logo><div><div class="idc-school-name" data-idc-school></div><div class="idc-school-sub">OFFICIAL SCHOOL IDENTIFICATION</div></div></div><div class="idc-card-title">SCHOOL IDENTIFICATION CARD</div><div class="idc-photo" data-idc-photo-preview>👤</div><div class="idc-member-name" data-idc-name></div><div class="idc-member-type" data-idc-type></div><div class="idc-details"><div class="idc-detail"><span class="idc-detail-label" data-idc-id-label>Admission No.</span><span class="idc-detail-value" data-idc-id></span></div><div class="idc-detail"><span class="idc-detail-label">Designation</span><span class="idc-detail-value" data-idc-role></span></div><div class="idc-detail"><span class="idc-detail-label">Department / Class</span><span class="idc-detail-value" data-idc-department></span></div><div class="idc-detail"><span class="idc-detail-label">Division / House</span><span class="idc-detail-value" data-idc-division></span></div></div><div class="idc-card-bottom"><div class="idc-validity">VALID UNTIL<strong data-idc-valid></strong></div><div class="idc-qr"></div></div></div></div><div class="id-card" data-idc-back><div class="idc-card-content idc-back-content"><div class="idc-back-title" data-idc-back-school></div><div class="idc-gold-line"></div><div class="idc-return-title">If this card is found</div><div class="idc-address">Please return this identification card to:<br><br><strong data-idc-address></strong><br><br>Tel: +971 00 000 0000<br>Email: admin@school.edu</div><div class="idc-emergency"><div class="idc-emergency-title">Emergency Contact</div><div class="idc-emergency-number" data-idc-emergency></div></div><div class="idc-signature">Authorized Signature / Principal</div><div class="idc-card-number">CARD NO: <strong data-idc-back-id></strong></div><div class="idc-barcode"></div><div class="idc-barcode-number" data-idc-barcode></div></div></div></div></section>
        </div>
        <section class="idc-panel"><div class="idc-record-toolbar"><div class="idc-record-filters"><select class="idc-filter" aria-label="Filter by member type" data-idc-filter-type><option value="">All member types</option><option>Student</option><option>Teacher</option><option>Staff</option><option>Administrator</option><option>Principal / Headteacher</option><option>Driver</option><option>Security</option><option>Librarian</option><option>Other</option></select><select class="idc-filter" aria-label="Filter by card status" data-idc-filter-status><option value="">All statuses</option><option>Active</option><option>Inactive</option><option>Expired</option><option>Lost</option><option>Replaced</option></select></div><input class="idc-search" type="search" placeholder="Search name, ID, type, department..." aria-label="Search ID cards" data-idc-search><button class="idc-btn idc-btn-light idc-export-btn" type="button" data-idc-export><i class="fas fa-download"></i> CSV</button></div><div class="idc-table-wrap"><table class="idc-table"><thead><tr><th>#</th><th>Member</th><th>Member ID</th><th>Type</th><th>Role</th><th>Department / Class</th><th>Division</th><th>Valid Until</th><th>Status</th><th>Actions</th></tr></thead><tbody data-idc-table></tbody></table><div class="idc-empty hidden" data-idc-empty>No ID records found.</div></div></section><div class="idc-view-modal hidden" data-idc-view-modal role="dialog" aria-modal="true" aria-label="Student ID card preview"><div class="idc-view-dialog"><header><div><h3 data-idc-view-title>ID Card Preview</h3><p>Front and back of this card</p></div><button type="button" class="idc-btn idc-btn-light" data-idc-view-close aria-label="Close preview">Close</button></header><div class="idc-view-cards" data-idc-view-cards></div></div></div><div class="idc-toast" data-idc-toast></div>`;
    const idcToolActions = document.createElement('div');
    idcToolActions.className = 'idc-tool-actions';
    idcToolActions.append(sec.querySelector('[data-idc-export]'), sec.querySelector('[data-idc-new]'));
    sec.querySelector('.idc-record-toolbar').append(idcToolActions);
    const qrSurface = document.createElement('div');
    qrSurface.className = 'idc-attendance-qr';
    qrSurface.innerHTML = '<canvas data-idc-qr role="img" aria-label="Member attendance QR code"></canvas><span>SCAN FOR ATTENDANCE</span>';
    const scannerButton = document.createElement('button');
    scannerButton.className = 'idc-btn idc-btn-light';
    scannerButton.type = 'button';
    scannerButton.dataset.idcOpenScanner = '';
    scannerButton.innerHTML = '<i class="fas fa-qrcode" aria-hidden="true"></i> Scan attendance';
    sec.querySelector('.idc-record-toolbar').prepend(scannerButton);
    sec.querySelector('.idc-qr')?.remove();
    sec.querySelector('.idc-barcode')?.replaceWith(qrSurface);
    sec.querySelector('.idc-return-title')?.before(qrSurface);
    sec.querySelector('.idc-signature')?.remove();
    const returnDetails = sec.querySelector('.idc-address');
    returnDetails.innerHTML = 'Please return this identification card to:<br><strong data-idc-address></strong><br>Tel: +971 00 000 0000<br>Email: admin@school.edu';

    const scannerPanel = document.createElement('section');
    scannerPanel.className = 'idc-panel idc-scan-panel hidden';
    scannerPanel.dataset.idcScanPanel = '';
    scannerPanel.innerHTML = `<div class="idc-scan-heading"><div><h3>QR Attendance Scanner</h3><p>Use a member QR code or an enrolled face to record attendance.</p></div><button class="idc-btn idc-btn-light" type="button" data-idc-close-scanner aria-label="Close attendance scanner">Close</button></div><div class="idc-scan-controls"><div class="idc-scan-option"><span>Identify member</span><strong>QR or Face</strong></div><div class="idc-scan-option"><span>Camera</span><div class="idc-scan-button-group" role="group" aria-label="Choose camera"><button class="idc-btn idc-btn-light is-selected" type="button" data-idc-camera-facing="environment" aria-pressed="true"><i class="fas fa-camera" aria-hidden="true"></i> Back</button><button class="idc-btn idc-btn-light" type="button" data-idc-camera-facing="user" aria-pressed="false"><i class="fas fa-camera-rotate" aria-hidden="true"></i> Front</button></div></div><div class="idc-scan-option"><span>Attendance action</span><div class="idc-scan-button-group" role="group" aria-label="Attendance action"><button class="idc-btn idc-btn-light is-selected" type="button" data-idc-scan-mode="check-in" aria-pressed="true"><i class="fas fa-right-to-bracket" aria-hidden="true"></i> Check in</button><button class="idc-btn idc-btn-light" type="button" data-idc-scan-mode="check-out" aria-pressed="false"><i class="fas fa-right-from-bracket" aria-hidden="true"></i> Check out</button></div></div></div><div class="idc-camera-frame" data-idc-camera-frame><video data-idc-camera playsinline muted aria-label="Camera showing a member QR code or face"></video><div class="idc-camera-member hidden" data-idc-camera-member aria-live="polite"><div class="idc-camera-member-photo-box"><img data-idc-camera-member-photo alt="" hidden><span data-idc-camera-member-photo-placeholder aria-label="Saved member photo unavailable"><i class="fas fa-user" aria-hidden="true"></i><small>Photo unavailable</small></span></div><div class="idc-camera-member-details"><strong data-idc-camera-member-name></strong><span data-idc-camera-member-id></span><span data-idc-camera-member-type></span><small data-idc-camera-member-status></small></div></div><div class="idc-camera-guide"><span class="idc-camera-guide-label">Keep the full QR code visible</span><div class="idc-camera-guide-box"><div class="idc-camera-scan-line" aria-hidden="true"></div></div><span class="idc-camera-guide-hint">Hold the phone steady; scanning is automatic</span></div><div class="idc-camera-message hidden" data-idc-camera-message role="status" aria-live="polite"></div></div><div class="idc-camera-actions"><button class="idc-btn idc-btn-primary" type="button" data-idc-camera-start><i class="fas fa-camera" aria-hidden="true"></i> Start camera</button><button class="idc-btn idc-btn-light" type="button" data-idc-camera-stop disabled><i class="fas fa-stop" aria-hidden="true"></i> Stop camera</button></div><p class="idc-scan-status" data-idc-scan-status role="status" aria-live="polite">Choose check-in or check-out, then start the camera.</p><div class="idc-scan-result hidden" data-idc-scan-result role="status" aria-live="polite"><strong data-idc-result-action></strong><span class="idc-result-name"><b>Member:</b> <span data-idc-result-name></span></span><span><b>Date:</b> <span data-idc-result-date></span></span><span><b>Time:</b> <span data-idc-result-time></span></span></div>`;
    scannerPanel.querySelector('.idc-scan-heading > div').remove();
    const scanControls = scannerPanel.querySelector('.idc-scan-controls');
    scanControls.querySelector('.idc-scan-option').remove();
    const scannerHeading = scannerPanel.querySelector('.idc-scan-heading');
    scannerHeading.insertBefore(scanControls, scannerHeading.querySelector('[data-idc-close-scanner]'));
    const idRecordsPanel = sec.querySelector('.idc-record-heading')?.closest('.idc-panel');
    const scannerClock = document.createElement('div');
    scannerClock.className = 'idc-camera-clock';
    scannerClock.setAttribute('role', 'timer');
    scannerClock.setAttribute('aria-label', 'Current date and time');
    scannerClock.setAttribute('aria-live', 'off');
    const scannerDate = document.createElement('span');
    const scannerTime = document.createElement('span');
    scannerClock.append(scannerDate, scannerTime);
    scannerPanel.querySelector('[data-idc-camera-frame]').append(scannerClock);
    const scannerWorkspace = document.createElement('div');
    scannerWorkspace.className = 'idc-scanner-workspace';
    const cameraColumn = document.createElement('div');
    cameraColumn.className = 'idc-camera-column';
    const desktopRoster = document.createElement('aside');
    desktopRoster.className = 'idc-desktop-roster';
    desktopRoster.setAttribute('aria-labelledby', 'idc-roster-title');
    desktopRoster.innerHTML = '<header class="idc-roster-heading"><div><h3 id="idc-roster-title">Today’s attendance</h3><p data-idc-roster-summary>Loading members…</p></div><i class="fas fa-users" aria-hidden="true"></i></header><ul class="idc-roster-list" data-idc-roster-list aria-label="Member attendance status"></ul>';
    [
        scannerPanel.querySelector('[data-idc-scan-result]'),
        scannerPanel.querySelector('[data-idc-camera-frame]'),
        scannerPanel.querySelector('.idc-camera-actions'),
        scannerPanel.querySelector('[data-idc-scan-status]')
    ].forEach(element => cameraColumn.append(element));
    scannerWorkspace.append(cameraColumn, desktopRoster);
    scannerHeading.after(scannerWorkspace);
    const cameraDateFormatter = new Intl.DateTimeFormat(undefined, {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });
    const cameraTimeFormatter = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    let scannerClockTimer = null;
    const updateScannerClock = () => {
        const now = new Date();
        scannerDate.textContent = cameraDateFormatter.format(now);
        scannerTime.textContent = cameraTimeFormatter.format(now);
    };
    const startScannerClock = () => {
        updateScannerClock();
        if (scannerClockTimer === null) scannerClockTimer = window.setInterval(updateScannerClock, 1000);
    };
    const stopScannerClock = () => {
        window.clearInterval(scannerClockTimer);
        scannerClockTimer = null;
    };
    sec.querySelector('.report-cards-stats').before(scannerPanel);

    const faceEnrollmentControl = document.createElement('div');
    faceEnrollmentControl.className = 'idc-field idc-face-enrollment-control';
    faceEnrollmentControl.innerHTML = '<label>Optional face sign-in</label><button class="idc-btn idc-btn-light" type="button" data-idc-face-open><i class="fas fa-camera" aria-hidden="true"></i> Capture face</button><span data-idc-face-status role="status">Not enrolled</span>';
    sec.querySelector('.idc-fields').append(faceEnrollmentControl);
    const idCardsTableHeader = sec.querySelector('[data-idc-table]').closest('table').querySelector('thead tr');
    const faceStatusHeading = document.createElement('th');
    faceStatusHeading.textContent = 'Sign-in';
    idCardsTableHeader.insertBefore(faceStatusHeading, idCardsTableHeader.children[5] || null);
    const faceEnrollmentModal = document.createElement('section');
    faceEnrollmentModal.className = 'idc-view-modal hidden';
    faceEnrollmentModal.dataset.idcFaceModal = '';
    faceEnrollmentModal.setAttribute('role', 'dialog');
    faceEnrollmentModal.setAttribute('aria-modal', 'true');
    faceEnrollmentModal.setAttribute('aria-label', 'Optional face enrollment');
    faceEnrollmentModal.innerHTML = '<div class="idc-view-dialog idc-face-dialog"><header><div><h3>Optional face sign-in</h3><p>Face capture is optional; QR attendance stays available.</p></div><button class="idc-btn idc-btn-light" type="button" data-idc-face-close>Close</button></header><p class="idc-face-privacy">The face photo and template are saved with this member’s school ID record. Matching runs in this browser; camera video is not uploaded. Face matching does not verify liveness and can be fooled by a photo.</p><label class="idc-face-consent"><input type="checkbox" data-idc-face-consent> I have permission to capture and use this member’s face for attendance.</label><video data-idc-face-video playsinline muted aria-label="Camera preview for face enrollment"></video><p data-idc-face-message role="status" aria-live="polite">Confirm permission to start the camera.</p><div class="idc-face-actions"><button class="idc-btn idc-btn-primary" type="button" data-idc-face-start disabled>Start camera</button><button class="idc-btn idc-btn-primary" type="button" data-idc-face-capture disabled>Capture and enroll</button><button class="idc-btn idc-btn-light" type="button" data-idc-face-remove>Remove enrolled face</button></div></div>';
    sec.append(faceEnrollmentModal);
    const faceVideo = faceEnrollmentModal.querySelector('[data-idc-face-video]');
    const faceMessage = faceEnrollmentModal.querySelector('[data-idc-face-message]');
    const faceConsent = faceEnrollmentModal.querySelector('[data-idc-face-consent]');
    let faceEnrollmentStream = null;
    let faceDescriptor = null;
    let faceModelsLoaded = false;
    const faceModelPath = './vendor/face-api-models';
    const loadFaceModels = async () => {
        const faceApi = window.faceapi;
        if (!faceApi) throw new Error('Face matching is unavailable. Reload the app and try again.');
        if (faceModelsLoaded) return faceApi;
        faceMessage.textContent = 'Loading face recognition models…';
        await Promise.all([
            faceApi.nets.tinyFaceDetector.loadFromUri(faceModelPath),
            faceApi.nets.faceLandmark68TinyNet.loadFromUri(faceModelPath),
            faceApi.nets.faceRecognitionNet.loadFromUri(faceModelPath)
        ]);
        faceModelsLoaded = true;
        return faceApi;
    };
    const updateFaceStatus = () => {
        sec.querySelector('[data-idc-face-status]').textContent = faceDescriptor?.length === 128
            ? 'Enrolled for optional face sign-in'
            : 'Not enrolled';
    };
    const stopFaceEnrollmentCamera = () => {
        faceEnrollmentStream?.getTracks().forEach(track => track.stop());
        faceEnrollmentStream = null;
        faceVideo.srcObject = null;
        faceEnrollmentModal.querySelector('[data-idc-face-start]').disabled = !faceConsent.checked;
        faceEnrollmentModal.querySelector('[data-idc-face-capture]').disabled = true;
    };
    faceEnrollmentControl.querySelector('[data-idc-face-open]').addEventListener('click', () => {
        stopCamera();
        faceEnrollmentModal.classList.remove('hidden');
    });
    faceEnrollmentModal.querySelector('[data-idc-face-close]').addEventListener('click', () => {
        stopFaceEnrollmentCamera();
        faceEnrollmentModal.classList.add('hidden');
    });
    faceConsent.addEventListener('change', () => {
        faceEnrollmentModal.querySelector('[data-idc-face-start]').disabled = !faceConsent.checked;
        if (!faceConsent.checked) stopFaceEnrollmentCamera();
    });
    faceEnrollmentModal.querySelector('[data-idc-face-start]').addEventListener('click', async () => {
        if (!faceConsent.checked) return;
        try {
            await loadFaceModels();
            faceEnrollmentStream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } }
            });
            faceVideo.srcObject = faceEnrollmentStream;
            await faceVideo.play();
            faceEnrollmentModal.querySelector('[data-idc-face-start]').disabled = true;
            faceEnrollmentModal.querySelector('[data-idc-face-capture]').disabled = false;
            faceMessage.textContent = 'Look at the camera in good lighting, then capture.';
        } catch (error) {
            faceMessage.textContent = error.message || 'The camera could not start. Check permissions and try again.';
        }
    });
    faceEnrollmentModal.querySelector('[data-idc-face-capture]').addEventListener('click', async () => {
        const captureButton = faceEnrollmentModal.querySelector('[data-idc-face-capture]');
        captureButton.disabled = true;
        try {
            const faceApi = await loadFaceModels();
            const detections = await faceApi.detectAllFaces(faceVideo, new faceApi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.55 }))
                .withFaceLandmarks(true)
                .withFaceDescriptors();
            if (detections.length !== 1) throw new Error(detections.length ? 'Only one face should be visible at a time.' : 'No clear face found. Improve the lighting and try again.');
            faceDescriptor = Array.from(detections[0].descriptor);
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            let facePhoto = '';
            for (const maximumSize of [256, 192, 160, 128, 96]) {
                const scale = Math.min(1, maximumSize / Math.max(faceVideo.videoWidth, faceVideo.videoHeight));
                canvas.width = Math.round(faceVideo.videoWidth * scale);
                canvas.height = Math.round(faceVideo.videoHeight * scale);
                context.drawImage(faceVideo, 0, 0, canvas.width, canvas.height);
                for (const quality of [0.72, 0.58, 0.44]) {
                    facePhoto = canvas.toDataURL('image/jpeg', quality);
                    if (facePhoto.length <= 3800) break;
                }
                if (facePhoto.length <= 3800) break;
            }
            if (facePhoto.length > 3800) throw new Error('The face photo could not be compressed for the ID card. Try again in better lighting.');
            photo = facePhoto;
            sec.querySelector('[data-idc-photo-preview]').innerHTML = `<img src="${photo}" alt="Member face photo">`;
            updateFaceStatus();
            faceMessage.textContent = 'Face captured. Save the member ID card to store the face enrollment.';
            stopFaceEnrollmentCamera();
        } catch (error) {
            faceMessage.textContent = error.message || 'Face capture failed. Try again.';
            captureButton.disabled = false;
        }
    });
    faceEnrollmentModal.querySelector('[data-idc-face-remove]').addEventListener('click', () => {
        faceDescriptor = null;
        photo = '';
        sec.querySelector('[data-idc-photo-preview]').textContent = '👤';
        updateFaceStatus();
        faceMessage.textContent = 'Face enrollment removed. Save the member ID card to apply this change.';
    });
    faceEnrollmentModal.addEventListener('click', event => {
        if (event.target === faceEnrollmentModal) {
            stopFaceEnrollmentCamera();
            faceEnrollmentModal.classList.add('hidden');
        }
    });

    sec.querySelector('[data-idc-open-scanner]')?.addEventListener('click', () => {
        startScannerClock();
        sec.classList.add('idc-scanner-open');
        document.documentElement.classList.add('idc-attendance-scanner-open');
        const scannerNav = document.getElementById('mobileRoleNav');
        scannerNav?.classList.remove('mobile-role-nav-scanner-expanded');
        if (scannerNav) scannerNav.querySelector('[data-mobile-scanner-toggle]')?.removeAttribute('hidden');
        scannerNav?.querySelectorAll('[data-mobile-camera-control]').forEach(button => button.removeAttribute('hidden'));
        syncScannerNavbarControls();
        idRecordsPanel?.classList.add('hidden');
        scannerPanel.classList.remove('hidden');
        scannerPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    sec.querySelector('[data-idc-close-scanner]').addEventListener('click', () => {
        stopScannerClock();
        scannerPanel.classList.add('hidden');
        sec.classList.remove('idc-scanner-open');
        document.documentElement.classList.remove('idc-attendance-scanner-open');
        const scannerNav = document.getElementById('mobileRoleNav');
        scannerNav?.classList.remove('mobile-role-nav-scanner-expanded');
        if (scannerNav) scannerNav.querySelector('[data-mobile-scanner-toggle]')?.setAttribute('hidden', '');
        scannerNav?.querySelectorAll('[data-mobile-camera-control]').forEach(button => button.setAttribute('hidden', ''));
        idRecordsPanel?.classList.remove('hidden');
        window.returnFromSchoolPortalQrAttendanceScanner?.();
    });

    const defaultLogo = '';
    let records = []; let editingRecordId = ''; let photo = ''; let logo = defaultLogo; let schoolBrandName = ''; let schoolBrandLogo = ''; let selectedMemberRecordId = ''; const memberRecords = { students: [], teachers: [], staff: [] }; const memberRecordsLoaded = { students: false, teachers: false, staff: false }; const memberSubscriptions = []; let recordsIdentityKey = ''; let memberSubscriptionGeneration = 0; const fields = () => Object.fromEntries([...sec.querySelectorAll('[data-idc-field]')].map(field => [field.name, field.value])); const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]));
    let faceIndexRecords = [];
    let faceIndexDescriptors = new Float64Array(0);
    const rebuildFaceIndex = () => {
        faceIndexRecords = records.filter(record => Array.isArray(record.faceDescriptor)
            && record.faceDescriptor.length === 128
            && record.faceDescriptor.every(Number.isFinite)
            && record.deleted !== true);
        faceIndexDescriptors = new Float64Array(faceIndexRecords.length * 128);
        faceIndexRecords.forEach((record, index) => {
            faceIndexDescriptors.set(record.faceDescriptor, index * 128);
        });
    };
    const qrTokenField = document.createElement('input');
    qrTokenField.type = 'hidden';
    qrTokenField.name = 'qrToken';
    qrTokenField.dataset.idcField = '';
    sec.querySelector('.idc-fields').append(qrTokenField);
    const getRecord = () => ({...fields(), memberRecordId: selectedMemberRecordId, ...(fields().memberType === 'Student' && selectedMemberRecordId ? { studentId: selectedMemberRecordId } : {}), photo, faceDescriptor, logo, createdAt: new Date().toISOString()}); const toast = message => { const el = sec.querySelector('[data-idc-toast]'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400); };
    const renderQr = (canvas, token) => {
        const identity = window.schoolPortalData?.getIdentity?.();
        if (!canvas || !identity?.schoolId || !token || typeof window.qrcode !== 'function') return;
        const payload = `EDU1|${encodeURIComponent(identity.schoolId)}|${token}`;
        const qr = window.qrcode(0, 'H');
        qr.addData(payload);
        qr.make();
        const size = 224;
        const quietZone = 4;
        const moduleCount = qr.getModuleCount();
        const moduleSize = size / (moduleCount + quietZone * 2);
        const context = canvas.getContext('2d');
        canvas.width = size;
        canvas.height = size;
        context.fillStyle = '#fff';
        context.fillRect(0, 0, size, size);
        context.fillStyle = '#111827';
        for (let row = 0; row < moduleCount; row += 1) {
            for (let column = 0; column < moduleCount; column += 1) {
                if (!qr.isDark(row, column)) continue;
                const left = Math.floor((column + quietZone) * moduleSize);
                const top = Math.floor((row + quietZone) * moduleSize);
                const right = Math.ceil((column + quietZone + 1) * moduleSize);
                const bottom = Math.ceil((row + quietZone + 1) * moduleSize);
                context.fillRect(left, top, right - left, bottom - top);
            }
        }
        canvas.setAttribute('aria-label', `Attendance QR code for ${identity.schoolId}`);
    };
    const update = () => { const data = fields(); const valid = data.validUntil ? new Date(`${data.validUntil}T00:00:00`).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—'; sec.querySelector('[data-idc-school]').textContent = data.schoolName; sec.querySelector('[data-idc-back-school]').textContent = data.schoolName; sec.querySelector('[data-idc-name]').textContent = data.memberName || 'MEMBER NAME'; sec.querySelector('[data-idc-type]').textContent = data.memberType.toUpperCase(); sec.querySelector('[data-idc-id]').textContent = data.memberId; sec.querySelector('[data-idc-role]').textContent = data.designation; sec.querySelector('[data-idc-department]').textContent = data.department; sec.querySelector('[data-idc-division]').textContent = data.division; sec.querySelector('[data-idc-valid]').textContent = valid; sec.querySelector('[data-idc-back-id]').textContent = data.memberId; sec.querySelector('[data-idc-barcode]').textContent = data.memberId; sec.querySelector('[data-idc-emergency]').textContent = data.emergency; sec.querySelector('[data-idc-address]').innerHTML = `${escape(data.schoolName)}<br>${escape(data.schoolAddress)}`; sec.querySelectorAll('.id-card').forEach(card => card.style.background = `radial-gradient(circle at 90% 0%,${data.secondary},transparent 30%),linear-gradient(145deg,${data.primary},${data.secondary})`); };
    let recordPage = 0;
    const recordsPerPage = 100;
    const recordPagination = document.createElement('nav');
    recordPagination.className = 'idc-pagination';
    recordPagination.setAttribute('aria-label', 'ID card record pages');
    sec.querySelector('.idc-table-wrap').append(recordPagination);
    const render = () => {
        const query = sec.querySelector('[data-idc-search]').value.trim().toLowerCase();
        const memberType = sec.querySelector('[data-idc-filter-type]').value;
        const status = sec.querySelector('[data-idc-filter-status]').value;
        const filtered = records.map((record, index) => ({ record, index })).filter(({ record }) =>
            (!memberType || record.memberType === memberType)
            && (!status || record.status === status)
            && [record.memberName, record.memberId, record.memberType, record.department, record.designation, record.division]
                .some(value => String(value || '').toLowerCase().includes(query))
        );
        const pageCount = Math.max(1, Math.ceil(filtered.length / recordsPerPage));
        recordPage = Math.min(recordPage, pageCount - 1);
        const pageStart = recordPage * recordsPerPage;
        const pageRecords = filtered.slice(pageStart, pageStart + recordsPerPage);
        const table = sec.querySelector('[data-idc-table]');
        table.innerHTML = pageRecords.map(({ record, index }, row) => {
            const hasFace = Array.isArray(record.faceDescriptor) && record.faceDescriptor.length === 128;
            const hasQr = Boolean(record.qrToken);
            const signInMethod = hasFace && hasQr ? 'Face and QR' : hasFace ? 'Face only' : 'QR only';
            return `<tr><td>${pageStart + row + 1}</td><td><div class="idc-member-cell">${record.photo ? `<img class="idc-table-photo" src="${record.photo}" alt="">` : '<span class="idc-table-photo">👤</span>'}<strong>${escape(record.memberName)}</strong></div></td><td>${escape(record.memberId)}</td><td><span class="idc-badge">${escape(record.memberType)}</span></td><td>${escape(record.designation)}</td><td><span class="idc-badge ${hasFace ? 'idc-face-enrolled' : ''}">${signInMethod}</span></td><td>${escape(record.department)}</td><td>${escape(record.division)}</td><td>${escape(record.validUntil || '—')}</td><td><span class="idc-badge idc-status">${escape(record.status)}</span></td><td><div class="idc-actions"><button class="idc-action idc-view" data-action="view" data-index="${index}">View</button><button class="idc-action idc-edit" data-action="edit" data-index="${index}">Edit</button><button class="idc-action idc-delete" data-action="delete" data-index="${index}">Delete</button></div></td></tr>`;
        }).join('');
        recordPagination.hidden = filtered.length <= recordsPerPage;
        if (filtered.length > recordsPerPage) {
            const previous = document.createElement('button');
            previous.type = 'button';
            previous.className = 'idc-page-button';
            previous.textContent = 'Previous';
            previous.disabled = recordPage === 0;
            previous.addEventListener('click', () => {
                recordPage -= 1;
                render();
            });
            const pageStatus = document.createElement('span');
            pageStatus.textContent = `Showing ${pageStart + 1}-${Math.min(pageStart + recordsPerPage, filtered.length)} of ${filtered.length} (page ${recordPage + 1} of ${pageCount})`;
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'idc-page-button';
            next.textContent = 'Next';
            next.disabled = recordPage >= pageCount - 1;
            next.addEventListener('click', () => {
                recordPage += 1;
                render();
            });
            recordPagination.replaceChildren(previous, pageStatus, next);
        } else {
            recordPagination.replaceChildren();
        }
        sec.querySelector('[data-idc-empty]').classList.toggle('hidden', filtered.length > 0);
        const statusCounts = records.reduce((counts, record) => {
            const status = String(record.status || '').toLowerCase();
            if (status === 'active') counts.active += 1;
            else if (status === 'expired') counts.expired += 1;
            else counts.inactive += 1;
            return counts;
        }, { active: 0, expired: 0, inactive: 0 });
        sec.querySelector('[data-idc-stat="total"]').textContent = records.length;
        Object.entries(statusCounts).forEach(([status, count]) => {
            sec.querySelector(`[data-idc-stat="${status}"]`).textContent = count;
        });
    };
    const showCardPreview = record => {
        const [front, back] = [...sec.querySelectorAll('[data-idc-preview] .id-card')].map(card => card.cloneNode(true));
        const setText = (card, selector, value) => {
            const element = card.querySelector(selector);
            if (element) element.textContent = value || '';
        };
        setText(front, '[data-idc-school]', record.schoolName);
        setText(front, '[data-idc-name]', record.memberName || 'MEMBER NAME');
        setText(front, '[data-idc-type]', record.memberType?.toUpperCase());
        setText(front, '[data-idc-id]', record.memberId);
        setText(front, '[data-idc-role]', record.designation);
        setText(front, '[data-idc-department]', record.department);
        setText(front, '[data-idc-division]', record.division);
        setText(front, '[data-idc-valid]', record.validUntil
            ? new Date(`${record.validUntil}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : '—');
        setText(back, '[data-idc-back-school]', record.schoolName);
        setText(back, '[data-idc-address]', [record.schoolName, record.schoolAddress].filter(Boolean).join('\n'));
        setText(back, '[data-idc-emergency]', record.emergency);
        setText(back, '[data-idc-back-id]', record.memberId);
        setText(back, '[data-idc-barcode]', record.memberId);
        [front, back].forEach(card => {
            card.style.background = `radial-gradient(circle at 90% 0%,${record.secondary || '#1459d9'},transparent 30%),linear-gradient(145deg,${record.primary || '#071b3a'},${record.secondary || '#1459d9'})`;
        });
        const logoImage = front.querySelector('[data-idc-front-logo]');
        if (record.logo) logoImage.src = record.logo;
        else logoImage.remove();
        const photoContainer = front.querySelector('[data-idc-photo-preview]');
        photoContainer.replaceChildren();
        if (record.photo) {
            const image = document.createElement('img');
            image.src = record.photo;
            image.alt = 'Member photo';
            photoContainer.append(image);
        } else {
            photoContainer.textContent = '👤';
        }
        const modal = sec.querySelector('[data-idc-view-modal]');
        sec.querySelector('[data-idc-view-title]').textContent = `${record.memberName || 'Member'} ID Card`;
        const cardsContainer = sec.querySelector('[data-idc-view-cards]');
        cardsContainer.replaceChildren(front, back);
        renderQr(back.querySelector('[data-idc-qr]'), record.qrToken);
        modal.classList.remove('hidden');
    };
    const setForm = record => { sec.querySelectorAll('[data-idc-field]').forEach(field => { if (record[field.name] !== undefined) field.value = record[field.name]; }); qrTokenField.value = record.qrToken || crypto.randomUUID(); renderQr(sec.querySelector('[data-idc-qr]'), qrTokenField.value); const type = sec.querySelector('[name="memberType"]').value; const matchedMember = memberRecords[memberCollection(type)]?.find(item => memberRecordNumber(item, type) === String(record.memberId || '') && memberRecordName(item) === String(record.memberName || '')); selectedMemberRecordId = String(record.memberRecordId || record.studentId || memberRecordKey(matchedMember || {})); photo = record.photo || ''; faceDescriptor = Array.isArray(record.faceDescriptor) ? record.faceDescriptor : null; updateFaceStatus(); logo = record.logo || schoolBrandLogo; sec.querySelector('[data-idc-photo-preview]').innerHTML = photo ? `<img src="${photo}" alt="Member photo">` : '👤'; sec.querySelector('[data-idc-front-logo]').src = logo; refreshMemberOptions(); update(); };
    const clear = () => { editingRecordId = ''; selectedMemberRecordId = ''; faceDescriptor = null; updateFaceStatus(); setForm({memberType:'Student',memberName:'',memberId:'',designation:'',department:'',division:'',validUntil:'',emergency:'',status:'Active',primary:'#071b3a',secondary:'#1459d9',schoolName:schoolBrandName,schoolAddress:''}); sec.querySelector('[data-idc-editing]').textContent='New Record'; };
    const memberTypeSelect = sec.querySelector('[name="memberType"]');
    const memberRecordSelect = sec.querySelector('[data-idc-member-record]');
    const memberRecordSearch = document.createElement('input');
    memberRecordSearch.type = 'search';
    memberRecordSearch.placeholder = 'Search member name or ID';
    memberRecordSearch.setAttribute('aria-label', 'Search school members');
    memberRecordSearch.className = 'idc-member-search';
    memberRecordSelect.before(memberRecordSearch);
    const memberCollection = type => type === 'Student' ? 'students' : type === 'Teacher' ? 'teachers' : 'staff';
    const memberRecordKey = record => String(record.id || record.recordId || '');
    const memberRecordNumber = (record, type) => String(type === 'Student'
        ? record.admissionNo || record.admissionNumber || record.studentId || memberRecordKey(record)
        : record.employeeNo || record.staffId || record.employeeId || record.memberId || memberRecordKey(record));
    const memberRecordName = record => String(record.fullName || record.name || record.staffName
        || [record.firstName, record.middleName, record.lastName].filter(Boolean).join(' ') || '');
    const recordsForMemberType = type => {
        const collection = memberCollection(type);
        const allRecords = memberRecords[collection];
        if (['Student', 'Teacher', 'Staff'].includes(type)) return allRecords;
        const roleKeywords = {
            Administrator: /admin|administrator/i,
            'Principal / Headteacher': /principal|head.?teacher|head.?master/i,
            Driver: /driver/i,
            Security: /security|guard/i,
            Librarian: /librarian|library/i
        };
        const rolePattern = roleKeywords[type];
        return rolePattern ? allRecords.filter(record =>
            rolePattern.test([record.designation, record.role, record.jobTitle, record.staffType, record.memberType].join(' '))
        ) : allRecords;
    };
    function refreshMemberOptions() {
        if (!memberRecordSelect || !memberTypeSelect) return;
        const type = memberTypeSelect.value;
        const collection = memberCollection(type);
        const items = recordsForMemberType(type);
        const search = memberRecordSearch.value.trim().toLowerCase();
        const matches = items.filter(record => !search
            || [memberRecordNumber(record, type), memberRecordName(record)]
                .some(value => value.toLowerCase().includes(search)));
        const visibleItems = matches.slice(0, 100);
        const selectedRecord = items.find(record => memberRecordKey(record) === selectedMemberRecordId);
        if (selectedRecord && !visibleItems.includes(selectedRecord)) visibleItems.unshift(selectedRecord);
        const placeholder = !items.length
            ? `No ${type.toLowerCase()} records available`
            : !search && items.length > 100
                ? `Search ${items.length.toLocaleString()} ${type.toLowerCase()} records`
                : search && !matches.length
                    ? 'No matching members found'
                    : matches.length > 100
                        ? `100 of ${matches.length.toLocaleString()} matches; refine search`
                    : `Select ${type.toLowerCase()}`;
        memberRecordSelect.replaceChildren(new Option(placeholder, ''));
        visibleItems.forEach(record => {
            const id = memberRecordKey(record);
            if (!id) return;
            const number = memberRecordNumber(record, type);
            const name = memberRecordName(record) || number;
            memberRecordSelect.add(new Option(`${number} — ${name}`, id));
        });
        memberRecordSelect.value = items.some(record => memberRecordKey(record) === selectedMemberRecordId)
            ? selectedMemberRecordId
            : '';
        if (!memberRecordSelect.value && selectedMemberRecordId && memberRecordsLoaded[collection]) selectedMemberRecordId = '';
        memberRecordSelect.dataset.collection = collection;
    }
    memberRecordSearch.addEventListener('input', refreshMemberOptions);
    const fillFromSelectedMember = () => {
        const collection = memberRecordSelect.dataset.collection;
        const record = memberRecords[collection]?.find(item => memberRecordKey(item) === memberRecordSelect.value);
        if (!record) {
            selectedMemberRecordId = '';
            return;
        }
        selectedMemberRecordId = memberRecordKey(record);
        faceDescriptor = null;
        updateFaceStatus();
        const type = memberTypeSelect.value;
        const name = memberRecordName(record);
        const memberId = memberRecordNumber(record, type);
        const department = type === 'Student'
            ? [record.className || record.class, record.section || record.sectionName].filter(Boolean).join(' - ')
            : record.department || record.departmentName || record.staffDepartment || record.subject || '';
        const values = {
            memberName: name,
            memberId,
            designation: type === 'Student' ? 'Student' : record.designation || record.role || record.jobTitle || type,
            department,
            division: record.division || record.house || record.houseName || record.section || record.sectionName || '',
            emergency: record.emergency || record.emergencyContact || record.guardianPhone || record.phone || '',
            status: record.status || 'Active'
        };
        sec.querySelectorAll('[data-idc-field]').forEach(field => {
            if (Object.hasOwn(values, field.name)) field.value = values[field.name];
        });
        photo = String(record.photo || record.photoUrl || '');
        sec.querySelector('[data-idc-photo-preview]').innerHTML = photo ? `<img src="${escape(photo)}" alt="Member photo">` : '👤';
        update();
    };
    memberTypeSelect.addEventListener('change', () => {
        selectedMemberRecordId = '';
        memberRecordSelect.value = '';
        memberRecordSearch.value = '';
        refreshMemberOptions();
        ['memberName', 'memberId', 'designation', 'department', 'division', 'emergency'].forEach(name => {
            const field = sec.querySelector(`[name="${name}"]`);
            if (field) field.value = '';
        });
        photo = '';
        faceDescriptor = null;
        updateFaceStatus();
        sec.querySelector('[data-idc-photo-preview]').textContent = '👤';
        update();
    });
    memberRecordSelect.addEventListener('change', fillFromSelectedMember);
    sec.querySelector('[name="memberId"]').addEventListener('input', () => {
        if (!memberRecordSelect.value) return;
        selectedMemberRecordId = '';
        memberRecordSelect.value = '';
    });
    const loadMemberRecords = () => {
        const api = window.schoolPortalData;
        const identity = api?.getIdentity?.();
        if (!identity?.schoolId || !identity?.uid) return;
        if (typeof api?.subscribe !== 'function') {
            console.error('Unable to load member records for ID cards: school data service is unavailable.');
            toast('Member records are unavailable. Reload and try again.');
            return;
        }
        const identityKey = `${identity.schoolId}:${identity.uid}`;
        if (recordsIdentityKey === identityKey) return;
        memberSubscriptionGeneration += 1;
        const subscriptionGeneration = memberSubscriptionGeneration;
        memberSubscriptions.forEach(unsubscribe => unsubscribe());
        memberSubscriptions.length = 0;
        recordsIdentityKey = identityKey;
        records = [];
        rebuildFaceIndex();
        idCardsLoaded = false;
        memberRecordSearch.value = '';
        Object.keys(memberRecords).forEach(collection => {
            memberRecords[collection] = [];
            memberRecordsLoaded[collection] = false;
        });
        refreshMemberOptions();
        render();
        void api.subscribe('idCards', loadedRecords => {
            if (subscriptionGeneration !== memberSubscriptionGeneration) return;
            records = loadedRecords.filter(record => record.deleted !== true);
            rebuildFaceIndex();
            idCardsLoaded = true;
            render();
            renderAttendanceRoster();
            const identity = api.getIdentity?.();
            const canEditCards = ['schoolAdmin', 'superAdmin', 'director', 'headTeacher'].includes(identity?.role)
                || identity?.permissions?.idCards?.edit === true;
            if (canEditCards) {
                records.filter(record => record.id && !record.qrToken).forEach(record => {
                    const migratedRecord = { ...record, qrToken: crypto.randomUUID() };
                    void api.saveRecord('idCards', record.id, migratedRecord).then(() => {
                        if (subscriptionGeneration !== memberSubscriptionGeneration) return;
                        records = records.map(item => item.id === record.id ? migratedRecord : item);
                        rebuildFaceIndex();
                        render();
                        renderAttendanceRoster();
                    }).catch(error => {
                        console.warn(`Unable to add attendance QR to ID card ${record.id}.`, error);
                    });
                });
            }
        }).then(unsubscribe => {
            if (typeof unsubscribe !== 'function') return;
            if (subscriptionGeneration !== memberSubscriptionGeneration) unsubscribe();
            else memberSubscriptions.push(unsubscribe);
        }).catch(error => {
            if (subscriptionGeneration !== memberSubscriptionGeneration) return;
            recordsIdentityKey = '';
            console.error('Unable to load saved ID cards.', error);
            toast('Unable to load saved ID cards.');
        });
        Object.keys(memberRecords).forEach(collection => {
            void api.subscribe(collection, loadedRecords => {
                if (subscriptionGeneration !== memberSubscriptionGeneration) return;
                memberRecords[collection] = loadedRecords.filter(record => record.deleted !== true);
                memberRecordsLoaded[collection] = true;
                refreshMemberOptions();
                renderAttendanceRoster();
            }).then(unsubscribe => {
                if (typeof unsubscribe !== 'function') return;
                if (subscriptionGeneration !== memberSubscriptionGeneration) unsubscribe();
                else memberSubscriptions.push(unsubscribe);
            }).catch(error => {
                if (subscriptionGeneration !== memberSubscriptionGeneration) return;
                memberRecordsLoaded[collection] = true;
                console.error(`Unable to load ${collection} records for ID cards.`, error);
                refreshMemberOptions();
                renderAttendanceRoster();
            });
        });
    };
    let attendanceRecords = [];
    let attendanceRecordsLoaded = false;
    let idCardsLoaded = false;
    let attendanceSubscription = null;
    let attendanceIdentityKey = '';
    let cameraStream = null;
    let cameraStartId = 0;
    let cameraTimer = null;
    let recognitionTimer = null;
    let lastFrameErrorAt = 0;
    let frameScanInProgress = false;
    let cameraMessageTimer = null;
    let scannerAudioContext = null;
    let scanInProgress = false;
    let scannerMemberTimer = null;
    let lastScannedToken = '';
    let lastQrSeenAt = 0;
    const scannerVideo = sec.querySelector('[data-idc-camera]');
    const scannerStatus = sec.querySelector('[data-idc-scan-status]');
    const scannerResult = sec.querySelector('[data-idc-scan-result]');
    const scannerFrame = sec.querySelector('[data-idc-camera-frame]');
    const scannerMember = sec.querySelector('[data-idc-camera-member]');
    const scannerMemberPhoto = sec.querySelector('[data-idc-camera-member-photo]');
    const scannerMemberPhotoPlaceholder = sec.querySelector('[data-idc-camera-member-photo-placeholder]');
    scannerMemberPhoto.addEventListener('error', () => {
        scannerMemberPhoto.hidden = true;
        scannerMemberPhotoPlaceholder.hidden = false;
        scannerMemberPhotoPlaceholder.querySelector('small').textContent = 'Photo unavailable';
    });
    const showCameraMember = (card, rosterRecord, scanMethod) => {
        clearTimeout(scannerMemberTimer);
        const memberName = card.memberName || (rosterRecord ? memberRecordName(rosterRecord) : '') || 'Member';
        const memberId = card.memberId || (rosterRecord ? memberRecordNumber(rosterRecord, card.memberType) : '') || card.id || '';
        const memberPhoto = card.photo || card.photoURL || rosterRecord?.photo || rosterRecord?.photoUrl
            || rosterRecord?.photoURL || rosterRecord?.profilePhoto || '';
        scannerMemberPhoto.hidden = true;
        scannerMemberPhotoPlaceholder.hidden = Boolean(memberPhoto);
        scannerMemberPhotoPlaceholder.querySelector('small').textContent = memberPhoto ? 'Loading photo…' : 'Photo unavailable';
        if (memberPhoto) {
            scannerMemberPhoto.alt = `${memberName} photo`;
            scannerMemberPhoto.onload = () => {
                scannerMemberPhoto.hidden = false;
                scannerMemberPhotoPlaceholder.hidden = true;
            };
            scannerMemberPhoto.src = memberPhoto;
        } else {
            scannerMemberPhoto.onload = null;
            scannerMemberPhoto.removeAttribute('src');
        }
        scannerMember.querySelector('[data-idc-camera-member-name]').textContent = memberName;
        scannerMember.querySelector('[data-idc-camera-member-id]').textContent = memberId ? `ID: ${memberId}` : '';
        scannerMember.querySelector('[data-idc-camera-member-type]').textContent =
            `${card.designation || card.memberType || 'Member'} · ${scanMethod} scan`;
        scannerMember.querySelector('[data-idc-camera-member-status]').textContent =
            `${String(card.status || 'Active')}${card.validUntil ? ` · Valid until ${card.validUntil}` : ''}`;
        scannerMember.classList.remove('hidden');
        scannerMemberTimer = setTimeout(() => {
            scannerMember.classList.add('hidden');
        }, 4000);
    };
    const updateCameraMemberStatus = message => {
        scannerMember.querySelector('[data-idc-camera-member-status]').textContent = message;
    };
    const scannerResultPhoto = document.createElement('img');
    scannerResultPhoto.className = 'idc-scan-result-face';
    scannerResultPhoto.alt = '';
    const scannerResultTable = document.createElement('table');
    scannerResultTable.className = 'idc-scan-result-table';
    const scannerResultTableBody = document.createElement('tbody');
    scannerResultTable.append(scannerResultTableBody);
    scannerResult.replaceChildren(scannerResultPhoto, scannerResultTable);
    scannerFrame.after(scannerResult);
    let scannerResultTimer = null;
    const scannerMessage = sec.querySelector('[data-idc-camera-message]');
    const scannerCanvas = document.createElement('canvas');
    const scannerContext = scannerCanvas.getContext('2d', { willReadFrequently: true });
    const syncScannerNavbarControls = () => {
        const nav = document.getElementById('mobileRoleNav');
        const startButton = nav?.querySelector('[data-mobile-camera-control="start"]');
        const stopButton = nav?.querySelector('[data-mobile-camera-control="stop"]');
        if (startButton) startButton.disabled = sec.querySelector('[data-idc-camera-start]').disabled;
        if (stopButton) stopButton.disabled = sec.querySelector('[data-idc-camera-stop]').disabled;
    };
    let qrDetector = null;
    let qrFallbackFrame = 0;
    if (typeof window.BarcodeDetector === 'function') {
        try {
            qrDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
        } catch (error) {
            console.info('Native QR detection is unavailable; using the compatibility decoder.', error);
        }
    }
    const scanStatus = message => {
        if (scannerStatus.textContent === message) return;
        scannerStatus.textContent = message;
        scannerResult.classList.add('hidden');
    };
    const markScannerRecognition = () => {
        lastQrSeenAt = Date.now();
        scannerFrame.classList.add('is-qr-detected');
        clearTimeout(recognitionTimer);
        recognitionTimer = setTimeout(() => {
            scannerFrame.classList.remove('is-qr-detected');
        }, 1400);
    };
    const showCameraMessage = message => {
        clearTimeout(cameraMessageTimer);
        scannerMessage.textContent = message;
        scannerMessage.classList.remove('hidden');
        cameraMessageTimer = setTimeout(() => {
            scannerMessage.classList.add('hidden');
            scannerMessage.textContent = '';
        }, 4500);
    };
    const speakScanMessage = message => {
        if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return;
        try {
            const speech = window.speechSynthesis;
            speech.cancel();
            const utterance = new window.SpeechSynthesisUtterance(message);
            const femaleVoice = speech.getVoices().find(voice =>
                /female|woman|samantha|victoria|karen|moira|tessa|fiona|serena|susan|zira|jenny|aria|ava/i.test(voice.name)
            );
            if (femaleVoice) utterance.voice = femaleVoice;
            utterance.pitch = 1.15;
            utterance.onerror = event => console.warn('Attendance confirmation speech failed.', event.error);
            speech.speak(utterance);
        } catch (error) {
            console.warn('Unable to speak the attendance confirmation.', error);
        }
    };
    const timeOfDay = date => {
        const hour = date.getHours();
        if (hour >= 5 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
    };
    const formatAnnouncementTime = date => date.toLocaleTimeString([], {
        hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
    });
    const configureCamera = async stream => {
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities?.();
        const advanced = [];
        if (capabilities?.focusMode?.includes('continuous')) {
            advanced.push({ focusMode: 'continuous' });
        }
        if (!advanced.length) return;
        try {
            await track.applyConstraints({ advanced });
        } catch (error) {
            console.warn('Continuous autofocus is not available for QR scanning.', error);
        }
    };
    const prepareScannerAudio = async () => {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextConstructor) return;
        try {
            scannerAudioContext ||= new AudioContextConstructor();
            if (scannerAudioContext.state === 'suspended') await scannerAudioContext.resume();
        } catch (error) {
            console.warn('Unable to prepare QR scanner audio feedback.', error);
        }
    };
    const playScanSuccessSound = async () => {
        if (!scannerAudioContext) return;
        try {
            if (scannerAudioContext.state === 'suspended') await scannerAudioContext.resume();
            const startTime = scannerAudioContext.currentTime;
            [880, 1175].forEach((frequency, index) => {
                const start = startTime + index * 0.14;
                const oscillator = scannerAudioContext.createOscillator();
                const volume = scannerAudioContext.createGain();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, start);
                volume.gain.setValueAtTime(0.0001, start);
                volume.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
                volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
                oscillator.connect(volume);
                volume.connect(scannerAudioContext.destination);
                oscillator.start(start);
                oscillator.stop(start + 0.13);
            });
        } catch (error) {
            console.warn('Unable to play QR attendance success sound.', error);
        }
    };
    const showScanResult = (record, action, timestamp, card, rosterRecord) => {
        const date = new Date(timestamp);
        const memberPhoto = card.photo || rosterRecord.photo || rosterRecord.photoUrl || '';
        scannerResultPhoto.hidden = !memberPhoto;
        if (memberPhoto) {
            scannerResultPhoto.src = memberPhoto;
            scannerResultPhoto.alt = `${record.memberName} photo`;
        } else {
            scannerResultPhoto.removeAttribute('src');
        }
        const rows = [
            ['Name', record.memberName],
            ['ID number', record.memberDisplayId || record.memberId],
            ['Time', date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })],
            ['Period', `Good ${timeOfDay(date)}`]
        ];
        scannerResultTableBody.replaceChildren(...rows.map(([label, value]) => {
            const row = document.createElement('tr');
            const heading = document.createElement('th');
            heading.scope = 'row';
            heading.textContent = label;
            const cell = document.createElement('td');
            cell.textContent = value || '—';
            row.append(heading, cell);
            return row;
        }));
        clearTimeout(scannerResultTimer);
        scannerResult.classList.remove('hidden');
        scannerResult.classList.add('is-visible');
        scannerResultTimer = setTimeout(() => {
            scannerResult.classList.add('hidden');
            scannerResult.classList.remove('is-visible');
        }, 2000);
    };
    const stopCamera = () => {
        cameraStartId += 1;
        clearTimeout(cameraTimer);
        clearTimeout(recognitionTimer);
        cameraTimer = null;
        recognitionTimer = null;
        lastScannedToken = '';
        lastQrSeenAt = 0;
        lastFrameErrorAt = 0;
        frameScanInProgress = false;
        cameraStream?.getTracks().forEach(track => track.stop());
        cameraStream = null;
        scannerVideo.srcObject = null;
        scannerFrame.classList.remove('is-scanning');
        scannerFrame.classList.remove('is-qr-detected');
        clearTimeout(scannerMemberTimer);
        scannerMemberTimer = null;
        scannerMember.classList.add('hidden');
        clearTimeout(cameraMessageTimer);
        scannerMessage.classList.add('hidden');
        sec.querySelector('[data-idc-camera-start]').disabled = false;
        sec.querySelector('[data-idc-camera-stop]').disabled = true;
        syncScannerNavbarControls();
    };
    const attendanceAccess = identity => {
        const administrator = ['schoolAdmin', 'superAdmin', 'director', 'headTeacher'].includes(identity?.role);
        return administrator || (identity?.permissions?.attendance?.view === true
            && identity?.permissions?.attendance?.edit === true);
    };
    const connectAttendanceRecords = async () => {
        const api = window.schoolPortalData;
        const identity = api?.getIdentity?.();
        if (!identity || !attendanceAccess(identity) || typeof api?.subscribe !== 'function') return;
        const attendanceDate = localDate();
        const identityKey = `${identity.schoolId}:${identity.uid}:${attendanceDate}`;
        if (attendanceIdentityKey === identityKey) return;
        attendanceSubscription?.();
        attendanceIdentityKey = identityKey;
        attendanceRecordsLoaded = false;
        try {
            const unsubscribe = await api.subscribe('attendance', loadedRecords => {
                if (attendanceIdentityKey !== identityKey) return;
                attendanceRecords = loadedRecords.filter(record => record.deleted !== true);
                attendanceRecordsLoaded = true;
                renderAttendanceRoster();
            }, [{ field: 'data.date', operator: '==', value: attendanceDate }]);
            if (attendanceIdentityKey !== identityKey) {
                unsubscribe?.();
                return;
            }
            attendanceSubscription = unsubscribe;
        } catch (error) {
            if (attendanceIdentityKey === identityKey) attendanceIdentityKey = '';
            console.error('Unable to load attendance for the QR scanner.', error);
            scanStatus('Attendance records could not be loaded. Check your attendance access.');
        }
    };
    const attendanceMemberForCard = card => {
        const collection = memberCollection(card.memberType);
        const roster = memberRecords[collection] || [];
        const linkedRecordId = String(card.memberRecordId || card.studentId || '');
        return roster.find(record => linkedRecordId && memberRecordKey(record) === linkedRecordId)
            || roster.find(record => memberRecordNumber(record, card.memberType) === String(card.memberId || '')
                && memberRecordName(record) === String(card.memberName || ''));
    };
    const localDate = () => {
        const date = new Date();
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        return date.toISOString().slice(0, 10);
    };
    const renderAttendanceRoster = () => {
        const list = desktopRoster.querySelector('[data-idc-roster-list]');
        const summary = desktopRoster.querySelector('[data-idc-roster-summary]');
        const today = localDate();
        const eligibleCards = records.filter(card => String(card.status || 'Active').toLowerCase() === 'active'
            && (!card.validUntil || card.validUntil >= today)
            && attendanceMemberForCard(card));
        const members = eligibleCards.map(card => {
            const rosterRecord = attendanceMemberForCard(card);
            const memberType = card.memberType === 'Student' ? 'Students'
                : card.memberType === 'Teacher' ? 'Teachers' : 'Staff';
            const memberId = memberRecordKey(rosterRecord);
            const attendance = attendanceRecords.find(record => record.date === today
                && String(record.memberId || record.studentId || '') === memberId
                && (!record.memberType || record.memberType === memberType));
            const attendanceStatus = String(attendance?.status || '').trim();
            const status = attendance?.checkOutAt ? 'Checked out'
                : attendance?.checkInAt ? 'Present'
                    : attendanceStatus
                        ? attendanceStatus.replace(/\b\w/g, character => character.toUpperCase())
                        : 'Not marked';
            const statusClass = status.toLowerCase().includes('present') || status === 'Checked out'
                ? 'present'
                : status.toLowerCase() === 'late' ? 'late'
                    : status.toLowerCase() === 'absent' ? 'absent'
                        : status.toLowerCase() === 'excused' ? 'excused' : 'unmarked';
            const actionTime = attendance?.checkOutAt
                ? `Out ${formatScanTime(attendance.checkOutAt)}`
                : attendance?.checkInAt
                    ? `In ${formatScanTime(attendance.checkInAt)}`
                    : '';
            return {
                card,
                rosterRecord,
                name: card.memberName || memberRecordName(rosterRecord) || 'Member',
                id: card.memberId || memberRecordNumber(rosterRecord, card.memberType),
                detail: card.department || rosterRecord.className || rosterRecord.class
                    || rosterRecord.department || card.memberType || 'Member',
                status,
                statusClass,
                actionTime
            };
        }).sort((first, second) => first.name.localeCompare(second.name));
        const markedMembers = members.filter(member => member.statusClass !== 'unmarked').length;
        summary.textContent = `${markedMembers} marked · ${members.length} members`;
        if (!members.length) {
            const message = document.createElement('li');
            message.className = 'idc-roster-empty';
            message.textContent = idCardsLoaded ? 'No active, linked members to show.' : 'Loading members…';
            list.replaceChildren(message);
            return;
        }
        list.replaceChildren(...members.map(member => {
            const item = document.createElement('li');
            item.className = 'idc-roster-member';
            const avatar = document.createElement('span');
            avatar.className = 'idc-roster-avatar';
            avatar.setAttribute('aria-hidden', 'true');
            avatar.textContent = member.name.trim().charAt(0).toUpperCase() || 'M';
            const details = document.createElement('span');
            details.className = 'idc-roster-details';
            const name = document.createElement('strong');
            name.textContent = member.name;
            const memberInfo = document.createElement('small');
            memberInfo.textContent = [member.id, member.detail].filter(Boolean).join(' · ');
            details.append(name, memberInfo);
            const status = document.createElement('span');
            status.className = `idc-roster-status ${member.statusClass}`;
            status.textContent = member.status;
            const time = document.createElement('small');
            time.className = 'idc-roster-time';
            time.textContent = member.actionTime;
            item.append(avatar, details, status, time);
            return item;
        }));
    };
    const formatScanTime = value => new Date(value).toLocaleTimeString([], {
        hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
    });
    const readAttendanceSchedule = schoolId => {
        const key = `schoolAttendanceSettings:${encodeURIComponent(String(schoolId || 'default'))}`;
        try {
            const settings = JSON.parse(localStorage.getItem(key) || '{}');
            const isValidTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
            return {
                signInTime: isValidTime(settings.signInTime) ? settings.signInTime : '',
                signOutTime: isValidTime(settings.signOutTime) ? settings.signOutTime : ''
            };
        } catch (error) {
            console.error('Attendance schedule settings could not be read by the scanner.', error);
            return null;
        }
    };
    const isAfterSignInTime = (timestamp, signInTime) => {
        if (!signInTime) return false;
        const [hour, minute] = signInTime.split(':').map(Number);
        const actual = new Date(timestamp);
        return actual.getHours() * 3600 + actual.getMinutes() * 60 + actual.getSeconds() > hour * 3600 + minute * 60;
    };
    const scanOutcome = (message, speechMessage = message, scanMethod = 'QR') => {
        scanStatus(message);
        return { recorded: false, message, speechMessage: `${scanMethod} scan. ${speechMessage}` };
    };
    const cardAvailabilityMessage = card => {
        if (String(card.status || 'Active').toLowerCase() !== 'active') return 'This ID card is inactive.';
        if (card.validUntil && card.validUntil < localDate()) return 'This ID card has expired.';
        return '';
    };
    const recordAttendanceScan = async (decodedText, scanMethod = 'QR') => {
        const outcome = message => scanOutcome(message, message, scanMethod);
        const [prefix, encodedSchoolId, token, extra] = decodedText.split('|');
        if (prefix !== 'EDU1' || !encodedSchoolId || !token || extra !== undefined) {
            return outcome('That QR code is not a school attendance card.');
        }
        let schoolId;
        try {
            schoolId = decodeURIComponent(encodedSchoolId);
        } catch {
            return outcome('That QR code is not valid. Try again.');
        }
        const identity = window.schoolPortalData?.getIdentity?.();
        if (!identity || schoolId !== identity.schoolId || !attendanceAccess(identity)) {
            return outcome('This card belongs to another school or your account cannot record attendance.');
        }
        if (!attendanceRecordsLoaded || !idCardsLoaded) {
            return outcome('School records are still loading. Wait a moment, then scan again.');
        }
        const card = records.find(record => record.qrToken === token || String(record.id || '') === token);
        if (!card) {
            return outcome('No saved ID card matches this QR code.');
        }
        const availabilityMessage = cardAvailabilityMessage(card);
        if (availabilityMessage) return outcome(availabilityMessage);
        const rosterRecord = attendanceMemberForCard(card);
        if (!rosterRecord) {
            return outcome('Link this ID card to a saved student, teacher, or staff record first.');
        }
        const memberType = card.memberType === 'Student' ? 'Students'
            : card.memberType === 'Teacher' ? 'Teachers' : 'Staff';
        const memberId = memberRecordKey(rosterRecord);
        const date = localDate();
        const attendanceSchedule = readAttendanceSchedule(identity.schoolId);
        if (!attendanceSchedule) {
            return outcome('Attendance schedule settings could not be read. Reload the portal and try again.');
        }
        const recordId = `ATT-${date}-${encodeURIComponent(memberId)}`;
        const existing = attendanceRecords.find(record => record.date === date
            && String(record.memberId || record.studentId || '') === memberId
            && (!record.memberType || record.memberType === memberType));
        const action = sec.querySelector('[data-idc-scan-mode].is-selected').dataset.idcScanMode;
        const designation = card.designation || card.memberType || memberType;
        if (action === 'check-in' && existing?.checkInAt) {
            const scannedAt = new Date();
            const alreadySignedInAt = new Date(existing.checkInAt);
            const signedInPeriod = ['morning', 'afternoon'].includes(timeOfDay(alreadySignedInAt))
                ? ` in the ${timeOfDay(alreadySignedInAt)}`
                : '';
            const message = `Good ${timeOfDay(scannedAt)}, ${designation}. Already signed in at ${formatAnnouncementTime(alreadySignedInAt)}.`;
            return scanOutcome(message, `${designation}. Already signed in at ${formatAnnouncementTime(alreadySignedInAt)}${signedInPeriod}.`, scanMethod);
        }
        if (action === 'check-in' && existing?.checkOutAt) {
            return outcome(`${card.memberName} has completed attendance for today.`);
        }
        if (action === 'check-out' && !existing?.checkInAt) {
            return outcome(`${card.memberName} must check in before checking out.`);
        }
        if (action === 'check-out' && existing?.checkOutAt) {
            return outcome(`${card.memberName} already checked out at ${formatScanTime(existing.checkOutAt)}.`);
        }
        const timestamp = new Date().toISOString();
        const nextStatus = action === 'check-in'
            ? isAfterSignInTime(timestamp, attendanceSchedule.signInTime) ? 'Late' : 'Present'
            : existing?.status || 'Present';
        const record = {
            ...(existing || {}),
            id: existing?.id || recordId,
            memberId,
            memberDisplayId: card.memberId || memberRecordNumber(rosterRecord, card.memberType),
            ...(memberType === 'Students' ? { studentId: memberId } : {}),
            memberName: card.memberName || memberRecordName(rosterRecord),
            memberType,
            date,
            classDepartment: rosterRecord.className || rosterRecord.class || rosterRecord.department || '',
            section: rosterRecord.section || rosterRecord.sectionName || 'General',
            subject: existing?.subject || 'General',
            teacher: existing?.teacher || 'QR attendance scanner',
            status: nextStatus,
            remarks: existing?.remarks || '',
            ...(action === 'check-in' ? { checkInAt: timestamp } : { checkOutAt: timestamp }),
            createdAt: existing?.createdAt || timestamp
        };
        const api = window.schoolPortalData;
        if (typeof api?.saveRecord !== 'function') {
            return outcome('Attendance saving is unavailable. Reload the portal and try again.');
        }
        await api.saveRecord('attendance', record.id, record);
        window.dispatchEvent(new CustomEvent('school-portal-attendance-record-updated', {
            detail: { record }
        }));
        void api.sync?.();
        attendanceRecords = attendanceRecords.filter(item => item.id !== record.id);
        attendanceRecords.unshift(record);
        renderAttendanceRoster();
        const label = action === 'check-in' ? 'Signed in' : 'Signed out';
        scanStatus(`${label}: ${record.memberName}.`);
        showScanResult(record, action, timestamp, card, rosterRecord);
        const scannedAt = new Date(timestamp);
        const greeting = `Good ${timeOfDay(scannedAt)}, ${designation}.`;
        const message = action === 'check-in'
            ? `${greeting} Welcome! Signed in at ${formatAnnouncementTime(scannedAt)}.`
            : `${greeting} Signed out at ${formatAnnouncementTime(scannedAt)}.`;
        const speechMessage = action === 'check-in'
            ? `${designation}. Welcome. Signed in.`
            : `${designation}. Signed out.`;
        return { recorded: true, message, speechMessage: `${scanMethod} scan. ${speechMessage}` };
    };
    const handleCameraQr = (decodedText, scanMethod = 'QR') => {
        if (!decodedText) {
            const now = Date.now();
            if (now - lastQrSeenAt > 1500) {
                lastScannedToken = '';
                if (scannerStatus.textContent.startsWith('QR code')) {
                    scanStatus('Looking for a QR code. Align it inside the box to scan automatically.');
                }
            }
            return;
        }
        const [prefix, encodedSchoolId, token, extra] = decodedText.split('|');
        if (prefix !== 'EDU1' || !encodedSchoolId || !token || extra !== undefined) {
            scanStatus('QR code detected, but it is not a school attendance code.');
            return;
        }
        let schoolId;
        try {
            schoolId = decodeURIComponent(encodedSchoolId);
        } catch {
            scanStatus('QR code detected, but its school ID is invalid.');
            return;
        }
        if (schoolId !== window.schoolPortalData?.getIdentity?.()?.schoolId) {
            scanStatus('QR code detected, but it belongs to another school.');
            return;
        }
        if (token === lastScannedToken) return;
        scanStatus('School QR code detected. Checking the member record…');
        if (!attendanceRecordsLoaded || !idCardsLoaded) {
            scanStatus('QR code detected. Loading attendance records before registering…');
            return;
        }
        const matchedCard = records.find(record => record.qrToken === token || String(record.id || '') === token);
        if (!matchedCard) {
            scanStatus('QR code detected, but no matching ID card was found.');
            return;
        }
        const rosterCollection = memberCollection(matchedCard.memberType);
        if (!memberRecordsLoaded[rosterCollection]) {
            scanStatus('QR code detected. Loading the member record before registering…');
            return;
        }
        showCameraMember(matchedCard, attendanceMemberForCard(matchedCard), scanMethod);
        updateCameraMemberStatus('Member recognized. Checking attendance…');
        markScannerRecognition();
        lastScannedToken = token;
        const scanAction = sec.querySelector('[data-idc-scan-mode].is-selected').dataset.idcScanMode;
        const memberName = matchedCard.memberName || 'Member';
        scanStatus(scanAction === 'check-in'
            ? `${memberName} is signing in…`
            : `${memberName} is signing out…`);
        scanInProgress = true;
        void recordAttendanceScan(decodedText, scanMethod).then(recorded => {
            if (recorded?.recorded) {
                markScannerRecognition();
                showCameraMessage(recorded.message);
                updateCameraMemberStatus(recorded.message);
                speakScanMessage(recorded.speechMessage);
                void playScanSuccessSound();
            } else if (recorded?.message) {
                scanStatus(recorded.message);
                showCameraMessage(recorded.message);
                updateCameraMemberStatus(recorded.message);
                speakScanMessage(recorded.speechMessage);
                void playScanSuccessSound();
            }
        }).catch(error => {
            console.error('Unable to save QR attendance.', error);
            lastScannedToken = '';
            const message = error.message || 'Attendance could not be saved. Check your access and try again.';
            scanStatus(message);
            showCameraMessage(message);
            updateCameraMemberStatus(message);
            speakScanMessage(`${scanMethod} scan. Attendance could not be saved. Please try again.`);
        }).finally(() => { scanInProgress = false; });
    };
    const nearestEnrolledFace = descriptor => {
        if (descriptor.length !== 128 || faceIndexRecords.length === 0) return null;
        let closestIndex = -1;
        let closestDistanceSquared = Infinity;
        let secondClosestDistanceSquared = Infinity;
        for (let candidateIndex = 0; candidateIndex < faceIndexRecords.length; candidateIndex += 1) {
            const descriptorOffset = candidateIndex * 128;
            let distanceSquared = 0;
            for (let coordinate = 0; coordinate < 128; coordinate += 1) {
                const difference = faceIndexDescriptors[descriptorOffset + coordinate] - descriptor[coordinate];
                distanceSquared += difference * difference;
            }
            if (distanceSquared < closestDistanceSquared) {
                secondClosestDistanceSquared = closestDistanceSquared;
                closestDistanceSquared = distanceSquared;
                closestIndex = candidateIndex;
            } else if (distanceSquared < secondClosestDistanceSquared) {
                secondClosestDistanceSquared = distanceSquared;
            }
        }
        if (closestIndex < 0) return null;
        const closestDistance = Math.sqrt(closestDistanceSquared);
        if (closestDistance > 0.48) return null;
        if (Number.isFinite(secondClosestDistanceSquared)
            && Math.sqrt(secondClosestDistanceSquared) - closestDistance < 0.025) {
            return { ambiguous: true };
        }
        return { record: faceIndexRecords[closestIndex], distance: closestDistance };
    };
    const scanFaceFrame = async () => {
        if (!faceIndexRecords.length) {
            scanStatus('No face profiles are enrolled for this school. Use a member QR code.');
            return;
        }
        const faceApi = await loadFaceModels();
        const detections = await faceApi.detectAllFaces(scannerVideo,
            new faceApi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.45 }))
            .withFaceLandmarks(true)
            .withFaceDescriptors();
        if (!detections.length) {
            if (Date.now() - lastQrSeenAt > 1600) {
                lastScannedToken = '';
                if (!scannerStatus.textContent.startsWith('Looking for')
                    && !scannerStatus.textContent.startsWith('No face match')) {
                    scanStatus('Looking for a face. Center it in the guide and use good lighting.');
                }
            }
            return;
        }
        scanStatus('Face detected. Checking enrolled members…');
        if (detections.length !== 1) {
            scanStatus('Only one face should be visible to sign in.');
            return;
        }
        const match = nearestEnrolledFace(detections[0].descriptor);
        if (match?.ambiguous) {
            scanStatus('Face match is unclear. Use the member QR code instead.');
            return;
        }
        if (!match) {
            scanStatus('No face match. Face the camera in good light and move closer, or use QR sign-in.');
            return;
        }
        const faceRecordToken = match.record.qrToken || String(match.record.id || '');
        if (faceRecordToken && faceRecordToken === lastScannedToken) return;
        const rosterRecord = attendanceMemberForCard(match.record);
        showCameraMember(match.record, rosterRecord, 'Face');
        const availabilityMessage = cardAvailabilityMessage(match.record);
        if (availabilityMessage) {
            markScannerRecognition();
            lastScannedToken = faceRecordToken;
            scanStatus(availabilityMessage);
            showCameraMessage(availabilityMessage);
            updateCameraMemberStatus(availabilityMessage);
            speakScanMessage(`Face scan. ${availabilityMessage}`);
            void playScanSuccessSound();
            return;
        }
        if (!match.record.qrToken) {
            markScannerRecognition();
            lastScannedToken = faceRecordToken;
            const message = 'This member card needs a QR token before it can record attendance.';
            scanStatus(message);
            showCameraMessage(message);
            updateCameraMemberStatus(message);
            speakScanMessage(`Face scan. ${message}`);
            return;
        }
        const schoolId = window.schoolPortalData?.getIdentity?.()?.schoolId;
        if (!schoolId) return;
        scanStatus(`Face recognized: ${match.record.memberName || 'member'}. Recording attendance…`);
        handleCameraQr(`EDU1|${encodeURIComponent(schoolId)}|${match.record.qrToken}`, 'Face');
    };
    const scanCameraFrame = async () => {
        if (frameScanInProgress || scanInProgress || scannerVideo.readyState < HTMLMediaElement.HAVE_ENOUGH_DATA
            || !scannerVideo.videoWidth) {
            if (cameraStream) cameraTimer = setTimeout(scanCameraFrame, 100);
            return;
        }
        frameScanInProgress = true;
        try {
            let decodedText = '';
            let shouldTryQrFallback = !qrDetector;
            if (qrDetector) {
                try {
                    const detections = await qrDetector.detect(scannerVideo);
                    decodedText = detections[0]?.rawValue || '';
                    if (decodedText) qrFallbackFrame = 0;
                    else {
                        qrFallbackFrame += 1;
                        shouldTryQrFallback = qrFallbackFrame % 3 === 0;
                    }
                } catch (error) {
                    console.warn('Native QR detection failed; switching to the compatibility decoder.', error);
                    qrDetector = null;
                    shouldTryQrFallback = true;
                }
            }
            if (!decodedText && shouldTryQrFallback && typeof window.jsQR === 'function') {
                const width = Math.min(scannerVideo.videoWidth, 1280);
                const height = Math.round(scannerVideo.videoHeight * width / scannerVideo.videoWidth);
                if (scannerCanvas.width !== width || scannerCanvas.height !== height) {
                    scannerCanvas.width = width;
                    scannerCanvas.height = height;
                }
                scannerContext.drawImage(scannerVideo, 0, 0, width, height);
                const image = scannerContext.getImageData(0, 0, width, height);
                decodedText = window.jsQR(image.data, width, height, { inversionAttempts: 'dontInvert' })?.data || '';
            }
            if (decodedText) handleCameraQr(decodedText);
            else {
                handleCameraQr('');
                await scanFaceFrame();
            }
        } catch (error) {
            if (Date.now() - lastFrameErrorAt > 5000) {
                lastFrameErrorAt = Date.now();
                console.error('Unable to read a frame from the attendance camera. Scanning will continue.', error);
                scanStatus('A camera frame could not be processed. Scanning will retry automatically.');
            }
        } finally {
            frameScanInProgress = false;
            if (cameraStream) cameraTimer = setTimeout(scanCameraFrame, qrDetector ? 220 : 260);
        }
    };
    const startCamera = async () => {
        stopCamera();
        const startId = cameraStartId;
        stopFaceEnrollmentCamera();
        faceEnrollmentModal.classList.add('hidden');
        const identity = window.schoolPortalData?.getIdentity?.();
        if (!attendanceAccess(identity)) {
            scanStatus('Your account needs attendance view and edit access to use this scanner.');
            return;
        }
        if (!window.isSecureContext) {
            scanStatus('Camera access requires HTTPS. Open this portal using its secure HTTPS address.');
            return;
        }
        if (!navigator.mediaDevices?.getUserMedia || (!qrDetector && typeof window.jsQR !== 'function')) {
            scanStatus('Camera scanning is unavailable in this browser. Use an up-to-date browser with camera access.');
            return;
        }
        try {
            window.speechSynthesis?.resume();
        } catch (error) {
            console.warn('Unable to prepare attendance confirmation speech.', error);
        }
        void prepareScannerAudio();
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    facingMode: { ideal: sec.querySelector('[data-idc-camera-facing].is-selected').dataset.idcCameraFacing },
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            if (startId !== cameraStartId) {
                stream.getTracks().forEach(track => track.stop());
                return;
            }
            cameraStream = stream;
            const faceModelsPromise = faceIndexRecords.length
                ? loadFaceModels().then(
                    () => ({ error: null }),
                    error => ({ error })
                )
                : Promise.resolve({ error: null });
            const attendancePromise = attendanceRecordsLoaded
                ? Promise.resolve()
                : connectAttendanceRecords();
            await configureCamera(stream);
            if (startId !== cameraStartId || cameraStream !== stream) {
                stream.getTracks().forEach(track => track.stop());
                return;
            }
            scannerVideo.srcObject = stream;
            await scannerVideo.play();
            if (startId !== cameraStartId || cameraStream !== stream) return;
            scanStatus('Camera connected. Preparing face recognition…');
            const [{ error: modelError }] = await Promise.all([faceModelsPromise, attendancePromise]);
            if (startId !== cameraStartId || cameraStream !== stream) return;
            if (modelError) {
                stopCamera();
                scanStatus(modelError.message || 'Face matching is unavailable.');
                return;
            }
            scannerFrame.classList.add('is-scanning');
            sec.querySelector('[data-idc-camera-start]').disabled = true;
            sec.querySelector('[data-idc-camera-stop]').disabled = false;
            syncScannerNavbarControls();
            const guideLabel = scannerFrame.querySelector('.idc-camera-guide-label');
            const guideHint = scannerFrame.querySelector('.idc-camera-guide-hint');
            guideLabel.textContent = 'Show a member QR code or center one enrolled face';
            guideHint.textContent = 'QR and face matching run automatically in this browser';
            scanStatus(faceIndexRecords.length
                ? 'Looking for a QR code or enrolled face.'
                : 'No face profiles enrolled. Looking for a QR code.');
            cameraTimer = setTimeout(scanCameraFrame, 0);
        } catch (error) {
            if (startId !== cameraStartId) {
                stream?.getTracks().forEach(track => track.stop());
                return;
            }
            stopCamera();
            if (error.name === 'AbortError') {
                scanStatus('Camera startup was interrupted. Start the camera again.');
                return;
            }
            console.error('Unable to start the attendance camera.', error);
            scanStatus(error.name === 'NotAllowedError'
                ? 'Camera permission was denied. Allow camera access in your browser settings, then try again.'
                : error.name === 'NotFoundError'
                    ? 'No camera was found on this device.'
                    : error.name === 'NotReadableError'
                        ? 'The camera is busy in another app. Close it and try again.'
                        : !window.isSecureContext
                            ? 'Camera access requires HTTPS. Open this portal using its secure HTTPS address.'
                            : 'The camera could not start. Check browser permissions and try again.');
        }
    };
    sec.querySelector('[data-idc-camera-start]').addEventListener('click', startCamera);
    scannerPanel.querySelectorAll('[data-idc-camera-facing]').forEach(button => {
        button.addEventListener('click', () => {
            const wasScanning = Boolean(cameraStream);
            scannerPanel.querySelectorAll('[data-idc-camera-facing]').forEach(option => {
                const selected = option === button;
                option.classList.toggle('is-selected', selected);
                option.setAttribute('aria-pressed', String(selected));
            });
            stopCamera();
            if (wasScanning) void startCamera();
            else scanStatus('Camera selection saved. Start the camera to scan.');
        });
    });
    scannerPanel.querySelectorAll('[data-idc-scan-mode]').forEach(button => {
        button.addEventListener('click', () => {
            scannerPanel.querySelectorAll('[data-idc-scan-mode]').forEach(option => {
                const selected = option === button;
                option.classList.toggle('is-selected', selected);
                option.setAttribute('aria-pressed', String(selected));
            });
            const action = button.dataset.idcScanMode === 'check-in' ? 'check-in' : 'check-out';
            scanStatus(`Check ${action === 'check-in' ? 'in' : 'out'} selected. Identify members by QR or face.`);
        });
    });
    sec.querySelector('[data-idc-camera-stop]').addEventListener('click', stopCamera);
    sec.querySelector('[data-idc-close-scanner]').addEventListener('click', stopCamera);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopCamera();
            stopFaceEnrollmentCamera();
        }
    });
    window.addEventListener('pagehide', () => {
        stopCamera();
        stopFaceEnrollmentCamera();
    });
    window.addEventListener('school-portal-identity-ready', () => {
        loadMemberRecords();
        renderQr(sec.querySelector('[data-idc-qr]'), qrTokenField.value);
        void connectAttendanceRecords();
    });
    window.addEventListener('school-portal-identity-cleared', () => {
        stopCamera();
        stopFaceEnrollmentCamera();
        memberSubscriptionGeneration += 1;
        memberSubscriptions.forEach(unsubscribe => unsubscribe());
        memberSubscriptions.length = 0;
        recordsIdentityKey = '';
        records = [];
        rebuildFaceIndex();
        idCardsLoaded = false;
        memberRecordSearch.value = '';
        sec.querySelector('[data-idc-search]').value = '';
        sec.querySelector('[data-idc-filter-type]').value = '';
        sec.querySelector('[data-idc-filter-status]').value = '';
        recordPage = 0;
        Object.keys(memberRecords).forEach(collection => {
            memberRecords[collection] = [];
            memberRecordsLoaded[collection] = false;
        });
        refreshMemberOptions();
        render();
        attendanceSubscription?.();
        attendanceSubscription = null;
        attendanceIdentityKey = '';
        attendanceRecordsLoaded = false;
        attendanceRecords = [];
        renderAttendanceRoster();
        lastScannedToken = '';
    });
    sec.querySelectorAll('[data-idc-field]').forEach(field => { field.addEventListener('input', update); field.addEventListener('change', update); }); sec.querySelector('[data-idc-new]').addEventListener('click', () => { sec.querySelector('[data-idc-editor]').classList.remove('hidden'); clear(); sec.querySelector('[data-idc-editor]').scrollIntoView({behavior:'smooth'}); }); sec.querySelector('[data-idc-close]').addEventListener('click', () => sec.querySelector('[data-idc-editor]').classList.add('hidden')); sec.querySelector('[data-idc-clear]').addEventListener('click', clear); sec.querySelector('[data-idc-toggle]').addEventListener('click', event => { const area = sec.querySelector('[data-idc-preview]'); const hidden = area.classList.toggle('hidden'); event.currentTarget.textContent = hidden ? 'Show Preview' : 'Hide Preview'; });
    const resetRecordPage = () => {
        recordPage = 0;
        render();
    };
    sec.querySelector('[data-idc-search]').addEventListener('input', resetRecordPage);
    sec.querySelector('[data-idc-filter-type]').addEventListener('change', resetRecordPage);
    sec.querySelector('[data-idc-filter-status]').addEventListener('change', resetRecordPage);
    sec.addEventListener('click', event => {
        const target = event.target.closest('[data-idc-save], [data-action="delete"]');
        if (!target) return;
        event.preventDefault();
        event.stopPropagation();
        if (target.matches('[data-idc-save]')) {
            void (async () => {
                const data = getRecord();
                if (!data.memberName.trim() || !data.memberId.trim()) {
                    toast('Please enter the member name and ID.');
                    return;
                }
                if (!selectedMemberRecordId) {
                    toast('Select a saved student, teacher, or staff record to enable QR attendance.');
                    return;
                }
                const api = window.schoolPortalData;
                if (typeof api?.saveRecord !== 'function') {
                    toast('ID-card storage is unavailable. Try again after reloading.');
                    return;
                }
                const existing = editingRecordId ? records.find(record => record.id === editingRecordId) : null;
                if (editingRecordId && !existing) {
                    toast('This ID card changed while you were editing. Close and reopen it before saving.');
                    return;
                }
                const duplicate = records.find(record => record.id !== existing?.id
                    && record.memberType === data.memberType
                    && (String(record.memberRecordId || record.studentId || '') === selectedMemberRecordId
                        || (!record.memberRecordId && !record.studentId
                            && String(record.memberId || '').trim() === data.memberId.trim()
                            && String(record.memberName || '').trim().toLowerCase() === data.memberName.trim().toLowerCase())));
                if (duplicate) {
                    toast(`${data.memberName} already has an ID card. Edit that card instead.`);
                    return;
                }
                const recordId = existing?.id || crypto.randomUUID();
                const savedRecord = {
                    ...data,
                    id: recordId,
                    createdAt: existing?.createdAt || data.createdAt
                };
                try {
                    const cloudRecord = await api.saveRecord('idCards', recordId, savedRecord);
                    const confirmedRecord = { ...savedRecord, ...(cloudRecord || {}), id: recordId };
                    records = [confirmedRecord, ...records.filter(record => record.id !== recordId)];
                    rebuildFaceIndex();
                    render();
                    renderAttendanceRoster();
                    editingRecordId = '';
                    sec.querySelector('[data-idc-editing]').textContent = 'New Record';
                    toast(savedRecord.photo
                        ? 'ID card and photo saved to the school cloud.'
                        : 'ID card saved to the school cloud.');
                } catch (error) {
                    console.error('Unable to save the ID card.', error);
                    toast(error?.code === 'permission-denied'
                        ? 'Firestore denied this save. Deploy the latest Firestore rules and confirm your account has ID Cards edit access.'
                        : `ID card could not be saved: ${error?.message || 'check your connection and try again.'}`);
                }
            })();
            return;
        }
        const index = Number(target.dataset.index);
        const record = records[index];
        if (!record || !confirm(`Delete ID record for ${record.memberName}?`)) return;
        const api = window.schoolPortalData;
        if (typeof api?.deleteRecord !== 'function') {
            toast('ID-card storage is unavailable. Try again after reloading.');
            return;
        }
        void api.deleteRecord('idCards', record.id).then(() => {
            records = records.filter(item => item.id !== record.id);
            rebuildFaceIndex();
            render();
            renderAttendanceRoster();
            toast('ID card deleted; cloud sync is pending.');
        }).catch(error => {
            console.error('Unable to delete the ID card.', error);
            toast('ID card could not be deleted. Please try again.');
        });
    }, true);
    window.addEventListener('school-portal-sync-update', event => {
        if (event.detail?.collection !== 'idCards') return;
        if (event.detail.state === 'synced') toast('ID card synced to the school cloud.');
    });
    const readFile = (event, callback) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => callback(reader.result);
        reader.readAsDataURL(file);
    };
    sec.querySelector('[data-idc-photo]').addEventListener('change', event => readFile(event, value => {
        photo = value;
        sec.querySelector('[data-idc-photo-preview]').innerHTML = `<img src="${value}" alt="Member photo">`;
    }));
    sec.querySelector('[data-idc-logo]').addEventListener('change', event => readFile(event, value => {
        logo = value;
        sec.querySelector('[data-idc-front-logo]').src = value;
    }));
    sec.querySelector('[data-idc-export]').addEventListener('click', () => {
        if (!records.length) return toast('There are no records to export.');
        const rows = [['Member Type', 'Name', 'Member ID', 'Designation', 'Department/Class', 'Division', 'Valid Until', 'Emergency Contact', 'Status'],
            ...records.map(record => [record.memberType, record.memberName, record.memberId, record.designation, record.department, record.division, record.validUntil, record.emergency, record.status])];
        const csv = rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'school-id-records.csv';
        link.click();
        URL.revokeObjectURL(url);
    });
    sec.querySelector('[data-idc-table]').addEventListener('click', event => {
        const button = event.target.closest('[data-action="edit"], [data-action="view"]');
        if (!button) return;
        const index = Number(button.dataset.index);
        if (!records[index]) return;
        if (button.dataset.action === 'view') {
            showCardPreview(records[index]);
            return;
        }
        editingRecordId = records[index].id;
        setForm(records[index]);
        sec.querySelector('[data-idc-editor]').classList.remove('hidden');
        sec.querySelector('[data-idc-editing]').textContent = 'Editing Record';
        sec.querySelector('[data-idc-editor]').scrollIntoView({ behavior: 'smooth' });
    });
    const viewModal = sec.querySelector('[data-idc-view-modal]');
    sec.querySelector('[data-idc-view-close]').addEventListener('click', () => viewModal.classList.add('hidden'));
    viewModal.addEventListener('click', event => {
        if (event.target === viewModal) viewModal.classList.add('hidden');
    });
    viewModal.addEventListener('keydown', event => {
        if (event.key === 'Escape') viewModal.classList.add('hidden');
    });
    sec.querySelector('[name="schoolName"]').removeAttribute('value');
    sec.querySelector('[data-idc-front-logo]').src = logo; clear(); render(); refreshMemberOptions(); loadMemberRecords();
    void (async () => {
        const identity = window.schoolPortalData?.getIdentity?.();
        if (!identity?.schoolId || typeof window.schoolPortalFirebase?.getSchool !== 'function') return;
        try {
            const school = await window.schoolPortalFirebase.getSchool(identity.schoolId);
            const schoolName = sec.querySelector('[name="schoolName"]');
            schoolBrandName = school.schoolName || '';
            schoolBrandLogo = school.logoURL || '';
            if (!schoolName.value) schoolName.value = schoolBrandName;
            logo = schoolBrandLogo;
            const logoImage = sec.querySelector('[data-idc-front-logo]');
            if (logo) logoImage.src = logo;
            update();
        } catch (error) {
            console.error('Unable to load school branding for ID cards.', error);
            toast('School branding could not be loaded.');
        }
    })();
    return sec;
}

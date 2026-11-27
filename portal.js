/* =========================================================
   PORTAL.JS - Unified JavaScript for E-Request Canaman
   ========================================================= */

const STORAGE_KEYS = {
  RESIDENTS: 'erequest_directory_residents_v4',
  DOCS: 'erequest_shared_documents',
  OFFICIALS: 'erequest_officials_v1',
  USERS: 'erequest_users',
  CURRENT_USER: 'erequest_current_user',
  NEW_REG: 'erequest_newly_registered'
};

// 1. SESSION & AUTH HELPER
function getCurrentUser(defaultRole = 'admin') {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
  } catch (e) {}

  if (!user) {
    user = defaultRole === 'admin'
      ? {
          id: 'ADMIN-001',
          firstName: 'Admin',
          fullName: 'Municipal Administrator',
          email: 'admin@canaman.ph',
          barangay: 'Canaman',
          role: 'admin'
        }
      : {
          id: 'RES-10482',
          firstName: 'Juan',
          fullName: 'Juan Dela Cruz',
          email: 'juan.delacruz@canaman.ph',
          barangay: 'Baras',
          role: 'resident'
        };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }
  return user;
}

function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  window.location.href = 'index.html';
}

// 2. INDEX.HTML LOGIC
function initIndexPage() {
  const switchBtn = document.getElementById('switchRoleBtn');
  if (!switchBtn) return;

  function syncMetrics() {
    const user = getCurrentUser('admin');
    const docs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCS)) || [];
    const residents = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESIDENTS)) || [];
    const submittedCount = docs.length || 4;
    const activeCount = residents.length ? residents.filter(r => r.status === 'Active').length : 4;
    const totalCount = residents.length || 6;
    const isAdmin = user.role === 'admin';

    document.getElementById('topRoleBadge').textContent = isAdmin ? 'Admin' : 'Resident';
    document.getElementById('heroMainGreeting').textContent = isAdmin
      ? 'Good Day Admin'
      : `Good Day ${user.firstName || user.fullName || 'Resident'}`;
    switchBtn.textContent = isAdmin ? 'Switch to Resident' : 'Switch to Admin';

    document.getElementById('homeRequestsCount').textContent = submittedCount;
    document.getElementById('homeRequestsSub').textContent =
      submittedCount === 1 ? '1 submitted document request' : `${submittedCount} submitted document requests`;
    document.getElementById('navResidentDocsLink').textContent = `Resident Documents (${submittedCount})`;
    document.getElementById('homeActiveAccounts').textContent = activeCount;
    document.getElementById('homeActiveSub').textContent = `${activeCount} of ${totalCount} verified residents`;
  }

  switchBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const current = getCurrentUser('admin');
    if (current.role === 'admin') {
      const newlyReg = JSON.parse(localStorage.getItem(STORAGE_KEYS.NEW_REG) || 'null');
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newlyReg || {
        id: 'RES-10482',
        firstName: 'Juan',
        fullName: 'Juan Dela Cruz',
        email: 'juan.delacruz@canaman.ph',
        barangay: 'Baras',
        role: 'resident'
      }));
    } else {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({
        id: 'ADMIN-001',
        firstName: 'Admin',
        fullName: 'Municipal Administrator',
        email: 'admin@canaman.ph',
        barangay: 'Canaman',
        role: 'admin'
      }));
    }
    syncMetrics();
  });

  window.addEventListener('storage', syncMetrics);
  syncMetrics();
}

// 3. DASHBOARD.HTML LOGIC
function initDashboardPage() {
  const actionsGrid = document.getElementById('quickActionsGrid');
  if (!actionsGrid) return;

  const currentUser = getCurrentUser('admin');
  const isAdmin = currentUser.role === 'admin';
  const navBrandLink = document.getElementById('navBrandLink');

  const icons = {
    officials: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    events: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    forms: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>',
    residents: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    payments: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
    reports: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    docs: '<svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
  };

  if (isAdmin) {
    navBrandLink.href = 'dashboard.html';
    document.getElementById('userRoleBadge').textContent = 'Admin';
    document.getElementById('heroGreeting').textContent = 'Good Day Admin';
    document.getElementById('navRequestsLink').innerHTML = 'Resident Documents (<span id="navRequestCount">0</span>)';
    actionsGrid.innerHTML = `
      <a href="officials.html" class="action-btn"><span class="action-btn-icon">${icons.officials}</span><span>Officials</span></a>
      <a href="announcements.html" class="action-btn"><span class="action-btn-icon">${icons.events}</span><span>Events &amp; Announcements</span></a>
      <a href="request-document.html" class="action-btn"><span class="action-btn-icon">${icons.forms}</span><span>Request Document</span></a>
      <a href="residents.html" class="action-btn"><span class="action-btn-icon">${icons.residents}</span><span>Residents</span></a>
      <a href="payments.html" class="action-btn"><span class="action-btn-icon">${icons.payments}</span><span>Payments</span></a>
      <a href="reports.html" class="action-btn"><span class="action-btn-icon">${icons.reports}</span><span>Monthly Reports</span></a>
      <a href="documents.html" class="action-btn"><span class="action-btn-icon">${icons.docs}</span><span>Resident Documents</span></a>
    `;
  } else {
    navBrandLink.href = 'aboutus.html';
    document.getElementById('userRoleBadge').textContent = 'Resident';
    document.getElementById('heroGreeting').textContent = 'Good Day ' + (currentUser.firstName || currentUser.fullName);
    document.getElementById('navRequestsLink').innerHTML = 'My Requests (<span id="navRequestCount">0</span>)';
    actionsGrid.innerHTML = `
      <a href="officials.html" class="action-btn"><span class="action-btn-icon">${icons.officials}</span><span>Officials</span></a>
      <a href="announcements.html" class="action-btn"><span class="action-btn-icon">${icons.events}</span><span>Events &amp; Announcements</span></a>
      <a href="request-document.html" class="action-btn"><span class="action-btn-icon">${icons.forms}</span><span>Request Document</span></a>
      <a href="documents.html" class="action-btn"><span class="action-btn-icon">${icons.docs}</span><span>My Requests</span></a>
      <a href="aboutus.html" class="action-btn"><span class="action-btn-icon">${icons.payments}</span><span>About Us</span></a>
    `;
  }

  function updateCounters() {
    const allRequests = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCS)) || [];
    const count = isAdmin
      ? allRequests.length
      : allRequests.filter(r => r.userId === currentUser.id || r.residentName === currentUser.fullName).length;
    const badge = document.getElementById('navRequestCount');
    if (badge) badge.textContent = count;
  }

  updateCounters();

  window.openRequestModal = function(serviceName) {
    document.getElementById('selectedServiceName').value = serviceName;
    const nameInput = document.getElementById('residentName');
    const brgySelect = document.getElementById('residentBarangay');

    if (isAdmin) {
      document.getElementById('modalServiceTitle').textContent = 'Encode Walk-in: ' + serviceName;
      document.getElementById('modalSubmitBtn').textContent = 'Save Walk-in Request';
      nameInput.value = '';
      nameInput.readOnly = false;
    } else {
      document.getElementById('modalServiceTitle').textContent = 'Request: ' + serviceName;
      document.getElementById('modalSubmitBtn').textContent = 'Submit Request';
      nameInput.value = currentUser.fullName;
      nameInput.readOnly = true;
      if (currentUser.barangay && currentUser.barangay !== 'Canaman') brgySelect.value = currentUser.barangay;
    }
    document.getElementById('requestModal').classList.add('show');
  };

  window.closeRequestModal = function() {
    document.getElementById('requestModal').classList.remove('show');
    document.getElementById('serviceRequestForm').reset();
  };

  const modalForm = document.getElementById('serviceRequestForm');
  if (modalForm) {
    modalForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const docRequests = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCS)) || [];
      const serviceName = document.getElementById('selectedServiceName').value;
      const barangay = document.getElementById('residentBarangay').value;
      const fileInput = document.getElementById('supportingFile');
      const fileName = (fileInput.files && fileInput.files[0]) ? fileInput.files[0].name : 'Walk-in_ID_Verified.jpg';
      const now = new Date();

      const newReq = {
        reference: 'DOC-2026-' + Math.floor(1050 + Math.random() * 899),
        userId: isAdmin ? 'WALK-IN' : currentUser.id,
        residentName: document.getElementById('residentName').value.trim(),
        barangay: barangay,
        documentType: serviceName,
        department: 'Municipal Office',
        releaseMode: 'Pickup at Barangay / Municipal Hall',
        filed: `${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
        priority: 'Normal',
        status: 'New',
        officeUpdateShort: 'Awaiting review',
        officeUpdateLong: 'Your request has been received and is waiting for initial screening by the Municipal Office.',
        currentStage: 'Current stage: Awaiting office review',
        pickupStatus: 'Not ready yet',
        paymentInfo: 'Cash upon pickup (₱50.00)',
        description: document.getElementById('requestPurpose').value.trim(),
        requirements: `Valid Resident ID attached: ${fileName} (Brgy. ${barangay})`
      };

      docRequests.unshift(newReq);
      localStorage.setItem(STORAGE_KEYS.DOCS, JSON.stringify(docRequests));
      updateCounters();
      window.closeRequestModal();
      alert(`Request ${newReq.reference} (${newReq.documentType}) submitted successfully!`);
    });
  }
}

// 4. REQUEST-DOCUMENT.HTML LOGIC
function initRequestDocumentPage() {
  const fullForm = document.getElementById('fullRequestForm');
  if (!fullForm) return;

  const currentUser = getCurrentUser('resident');
  const fullName = currentUser.fullName || 'Juan Dela Cruz';
  const initials = fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  document.getElementById('sidebarUserName').textContent = fullName;
  document.getElementById('sidebarAvatar').textContent = initials;
  document.getElementById('topUserName').textContent = fullName;
  document.getElementById('topAvatar').textContent = initials;
  document.getElementById('requesterName').value = fullName;
  document.getElementById('emailAddress').value = currentUser.email && currentUser.email.includes('@')
    ? currentUser.email
    : (currentUser.email || 'resident') + '@canaman.ph';

  if (currentUser.barangay && currentUser.barangay !== 'Canaman') {
    document.getElementById('residentBarangay').value = currentUser.barangay;
  }

  let selectedDocType = 'Barangay Clearance';
  let selectedDepartment = 'Barangay Office';
  let selectedDocFee = '₱50.00';
  let selectedReleaseMode = 'Pickup at Barangay / Municipal Hall';
  let selectedPaymentMethod = 'Online payment';
  let uploadedIdName = '';

  document.getElementById('residentIdFile').addEventListener('change', function() {
    const previewTag = document.getElementById('idPreviewTag');
    if (this.files && this.files.length > 0) {
      uploadedIdName = this.files[0].name;
      previewTag.textContent = 'Attached Resident ID: ' + uploadedIdName;
      previewTag.style.display = 'block';
    } else {
      uploadedIdName = '';
      previewTag.style.display = 'none';
    }
  });

  window.selectDocumentCard = function(cardEl) {
    document.querySelectorAll('.doc-option-card').forEach(c => c.classList.remove('selected'));
    cardEl.classList.add('selected');
    selectedDocType = cardEl.getAttribute('data-doc');
    selectedDepartment = cardEl.getAttribute('data-dept');
    selectedDocFee = cardEl.getAttribute('data-fee');
    document.getElementById('requestTitle').value = selectedDocType + ' request';
    document.getElementById('docFeeDisplay').textContent = 'Fee: ' + selectedDocFee;
  };

  window.selectReleaseCard = function(cardEl) {
    document.querySelectorAll('.release-card').forEach(c => c.classList.remove('selected'));
    cardEl.classList.add('selected');
    selectedReleaseMode = cardEl.getAttribute('data-release');
  };

  window.selectPaymentCard = function(cardEl) {
    document.querySelectorAll('.payment-card').forEach(c => c.classList.remove('selected'));
    cardEl.classList.add('selected');
    selectedPaymentMethod = cardEl.getAttribute('data-payment');
    const onlineBox = document.getElementById('onlinePaymentBox');
    const payRefInput = document.getElementById('paymentReference');
    onlineBox.style.display = selectedPaymentMethod === 'Online payment' ? 'block' : 'none';
    payRefInput.required = selectedPaymentMethod === 'Online payment';
  };

  window.copyPaymentNumber = function() {
    const numText = document.getElementById('officialPaymentNumber').textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(numText).then(() => alert('Official GCash/Maya number copied: ' + numText));
    } else {
      alert('Official GCash/Maya number: ' + numText);
    }
  };

  fullForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!uploadedIdName) {
      alert('Please upload your Valid Resident ID first.');
      return;
    }

    const allDocRequests = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCS)) || [];
    const now = new Date();
    const barangay = document.getElementById('residentBarangay').value;
    const paymentRef = document.getElementById('paymentReference').value.trim();
    const isPendingRef = paymentRef.toUpperCase() === 'PENDING' || paymentRef.length === 0;
    const isPaid = !isPendingRef || selectedDocFee.startsWith('Free');
    const paymentStatus = isPaid ? 'Paid' : 'Unpaid (Pay upon Admin confirmation)';

    const newRequest = {
      reference: 'DOC-2026-' + Math.floor(1050 + Math.random() * 899),
      userId: currentUser.id,
      residentName: document.getElementById('requesterName').value.trim(),
      barangay: barangay,
      residentIdFile: uploadedIdName,
      documentType: selectedDocType,
      department: selectedDepartment,
      fee: selectedDocFee,
      releaseMode: selectedReleaseMode,
      filed: `${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
      priority: document.getElementById('priorityLevel').value,
      status: 'New',
      officeUpdateShort: 'Verifying Resident ID & details',
      officeUpdateLong: `Your request and Resident ID (${uploadedIdName}) have been received by the ${selectedDepartment}.`,
      currentStage: 'Current stage: Awaiting office review & ID verification',
      pickupStatus: isPaid ? 'Not ready yet' : 'Pay online first',
      paymentInfo: !isPendingRef ? `${selectedPaymentMethod} · Ref: ${paymentRef} (${paymentStatus})` : `${selectedPaymentMethod} (${paymentStatus})`,
      description: document.getElementById('requestBackground').value.trim(),
      requirements: `Valid Resident ID attached: ${uploadedIdName} (Brgy. ${barangay})`
    };

    allDocRequests.unshift(newRequest);
    localStorage.setItem(STORAGE_KEYS.DOCS, JSON.stringify(allDocRequests));
    alert(`Document request ${newRequest.reference} (${selectedDocType}) submitted!`);
    window.location.href = 'documents.html';
  });
}

// 5. REGISTER.HTML LOGIC
function initRegisterPage() {
  const regForm = document.getElementById('registerForm');
  if (!regForm) return;

  regForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const middleName = document.getElementById('middleName').value.trim();
    const suffix = document.getElementById('suffix').value.trim();
    const gender = document.getElementById('gender').value;
    const age = document.getElementById('age').value.trim();
    const barangay = document.getElementById('barangay').value || 'Baras';
    const username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const alertBox = document.getElementById('alertBox');

    alertBox.style.display = 'none';
    alertBox.className = 'alert-box';

    if (!firstName || !lastName || !username || !password) {
      alertBox.textContent = 'Please fill in all required fields (*).';
      alertBox.classList.add('alert-error');
      alertBox.style.display = 'block';
      return;
    }

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    if (users.find(u => u.email.toLowerCase() === username)) {
      alertBox.textContent = 'That email or username is already taken.';
      alertBox.classList.add('alert-error');
      alertBox.style.display = 'block';
      return;
    }

    const fullName = [firstName, middleName, lastName, suffix].filter(Boolean).join(' ');
    const residentId = 'RES-' + String(Date.now()).slice(-5);
    const todayFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const newResident = {
      id: residentId,
      firstName, middleName, lastName, suffix, fullName,
      gender: gender || 'Not specified',
      age: age || 'N/A',
      barangay,
      email: username,
      password,
      role: 'resident',
      dateRegistered: todayFormatted
    };

    users.push(newResident);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.NEW_REG, JSON.stringify(newResident));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newResident));

    const directoryList = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESIDENTS)) || [];
    directoryList.unshift({
      id: residentId,
      initials: ((firstName[0] || 'R') + (lastName[0] || 'C')).toUpperCase(),
      firstName, lastName,
      name: fullName,
      status: 'Pending ID',
      zone: 'Portal Registration',
      housingType: 'Not Renting',
      household: 'Portal Registration · Canaman',
      barangay,
      email: username.includes('@') ? username : `${username}@canaman.ph`,
      phone: '0917-000-0000',
      registeredDate: todayFormatted,
      validUntil: 'Nov 18, 2028',
      expiringSoon: false,
      feeBalance: 0,
      isNew: true
    });
    localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(directoryList));

    window.location.href = 'register-success.html';
  });
}

// 6. ADD-RESIDENT.HTML LOGIC
function initAddResidentPage() {
  const newResForm = document.getElementById('newResidentForm');
  if (!newResForm) return;

  let uploadedPhotoUrl = '';
  document.getElementById('residentPhotoInput').addEventListener('change', function() {
    if (this.files && this.files.length > 0) {
      const reader = new FileReader();
      reader.onload = function(e) {
        uploadedPhotoUrl = e.target.result;
        const img = document.getElementById('residentPhotoPreview');
        img.src = uploadedPhotoUrl;
        img.style.display = 'block';
        document.getElementById('photoPlaceholderGroup').style.display = 'none';
      };
      reader.readAsDataURL(this.files[0]);
    }
  });

  window.refreshProgress = function() {
    let pct = 25, step = 1;
    if (document.getElementById('firstName').value.trim() && document.getElementById('lastName').value.trim()) { pct = 50; step = 2; }
    if (document.getElementById('resEmail').value.trim() && document.getElementById('resPhone').value.trim()) { pct = 75; step = 3; }
    if (document.getElementById('resZone').value.trim()) { pct = 100; step = 4; }
    document.getElementById('progressBarFill').style.width = pct + '%';
    document.getElementById('stepTextLabel').textContent = `Step ${step} of 4`;
  };

  window.toggleOccupancyFields = function() {
    const status = document.getElementById('housingStatusSelect').value;
    document.getElementById('notRentingSection').style.display = status === 'Not Renting (Homeowner)' ? 'block' : 'none';
    document.getElementById('nakikitiraSection').style.display = status === 'Nakikitira (Living with Household)' ? 'block' : 'none';
    document.getElementById('rentingSection').style.display = status === 'Renting (Tenant)' ? 'block' : 'none';
  };

  newResForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const middleName = document.getElementById('middleName').value.trim();
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');
    const brgy = document.getElementById('resBarangay').value;
    const zone = document.getElementById('resZone').value.trim();
    const occupancy = document.getElementById('housingStatusSelect').value;

    let housingType = 'Not Renting';
    let occupancyLabel = `${zone} · Not Renting (Own House)`;
    if (occupancy === 'Nakikitira (Living with Household)') {
      housingType = 'Nakikitira';
      const hostName = document.getElementById('hostFullName').value.trim();
      occupancyLabel = hostName ? `${zone} · Nakikitira kay ${hostName}` : `${zone} · Nakikitira`;
    } else if (occupancy === 'Renting (Tenant)') {
      housingType = 'Renting';
      const landlord = document.getElementById('landlordName').value.trim();
      occupancyLabel = landlord ? `${zone} · Renting (Landlord: ${landlord})` : `${zone} · Renting`;
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESIDENTS) || '[]');
    existing.unshift({
      id: 'RES-' + Math.floor(10500 + Math.random() * 8999),
      initials: ((firstName[0] || 'R') + (lastName[0] || 'C')).toUpperCase(),
      firstName, lastName,
      name: fullName,
      status: 'Active',
      zone, housingType,
      household: occupancyLabel,
      barangay: brgy,
      email: document.getElementById('resEmail').value.trim(),
      phone: document.getElementById('resPhone').value.trim(),
      registeredDate: 'Nov 18, 2026',
      validUntil: 'Nov 18, 2028',
      expiringSoon: false,
      feeBalance: parseFloat(document.getElementById('openingBalance').value.replace(/[^0-9.]/g, '')) || 0,
      photoUrl: uploadedPhotoUrl,
      isNew: true
    });

    localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(existing));
    alert(`New resident "${fullName}" has been added to Brgy. ${brgy}!`);
    window.location.href = 'residents.html';
  });
}

// 7. OFFICIALS.HTML LOGIC
function initOfficialsPage() {
  const tbody = document.getElementById('officialsTableBody');
  if (!tbody) return;

  const defaultOfficials = [
    { id: 'OFF-1001', initials: 'NL', name: 'Hon. Nelson M. Legaspi', role: 'Municipal Mayor', term: 'Term 2025–2028 · E-Signatory', status: 'Available', next: 'Municipal Council Session' },
    { id: 'OFF-1042', initials: 'RR', name: 'Hon. Ramon Rivera', role: 'Barangay Captain', term: 'Brgy. Baras · Term 2023–2026', status: 'Available', next: 'Barangay Clearance Signing' },
    { id: 'OFF-1088', initials: 'CM', name: 'Clarissa Mendoza', role: 'Barangay Secretary', term: 'Brgy. San Vicente · Verified', status: 'On duty', next: 'e-Request Document Verification' },
    { id: 'OFF-1002', initials: 'AV', name: 'Hon. Arturo Villafuerte', role: 'Vice Mayor', term: 'Sangguniang Bayan · Term 2025–2028', status: 'Available', next: 'Ordinance Committee Hearing' },
    { id: 'OFF-1114', initials: 'MT', name: 'Hon. Marisol Tolentino', role: 'Barangay Kagawad', term: 'Brgy. Dinaga · ID expires Dec 2026', status: 'Available', next: 'Peace & Order Desk Duty' },
    { id: 'OFF-1150', initials: 'KC', name: 'Kevin Castor', role: 'SK Chairperson', term: 'Brgy. Haring · Youth Council', status: 'On leave', next: 'Youth Sports & Assistance Desk' }
  ];

  function getOfficials() {
    let list = JSON.parse(localStorage.getItem(STORAGE_KEYS.OFFICIALS) || 'null');
    if (!list || !list.length) {
      list = defaultOfficials;
      localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(list));
    }
    return list;
  }

  window.renderOfficialsTable = function() {
    const list = getOfficials();
    const query = (document.getElementById('officialSearchInput').value || '').toLowerCase();
    const roleFilter = document.getElementById('officialRoleFilter').value;
    const statusFilter = document.getElementById('officialStatusFilter').value;

    document.getElementById('totalOfficialsCount').textContent = list.length;
    document.getElementById('availableOfficialsCount').textContent = list.filter(o => o.status === 'Available').length;
    document.getElementById('leaveOfficialsCount').textContent = list.filter(o => o.status === 'On leave').length;

    const filtered = list.filter(o => {
      const matchQuery = o.name.toLowerCase().includes(query) || o.role.toLowerCase().includes(query) || o.id.toLowerCase().includes(query);
      const matchRole = roleFilter === 'ALL' || o.role === roleFilter;
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      return matchQuery && matchRole && matchStatus;
    });

    tbody.innerHTML = filtered.map(o => {
      const pillClass = o.status === 'Available' ? 'status-available' : o.status === 'On duty' ? 'status-duty' : 'status-leave';
      return `
        <tr>
          <td>
            <div class="official-cell">
              <div class="avatar-circle">${o.initials}</div>
              <div>
                <p class="official-name">${o.name}</p>
                <p class="official-meta">${o.role} · ${o.id}</p>
              </div>
            </div>
          </td>
          <td>${o.term}</td>
          <td><span class="status-pill ${pillClass}"><span class="dot"></span>${o.status}</span></td>
          <td><strong>${o.next}</strong></td>
          <td><button type="button" class="btn-action" onclick="cycleOfficialStatus('${o.id}')">Switch Status</button></td>
        </tr>
      `;
    }).join('');
  };

  window.cycleOfficialStatus = function(id) {
    const list = getOfficials();
    const order = ['Available', 'On duty', 'On leave'];
    const target = list.find(o => o.id === id);
    if (target) {
      target.status = order[(order.indexOf(target.status) + 1) % order.length];
      localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(list));
      window.renderOfficialsTable();
    }
  };

  window.openOfficialModal = function() {
    document.getElementById('officialModal').classList.add('show');
  };

  window.closeOfficialModal = function() {
    document.getElementById('officialModal').classList.remove('show');
    document.getElementById('addOfficialForm').reset();
  };

  document.getElementById('addOfficialForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const list = getOfficials();
    const name = document.getElementById('offName').value.trim();
    const words = name.replace(/^Hon\.\s*/i, '').split(' ');
    const initials = ((words[0]?.[0] || 'O') + (words[words.length - 1]?.[0] || 'F')).toUpperCase();

    list.unshift({
      id: 'OFF-' + Math.floor(1200 + Math.random() * 800),
      initials,
      name,
      role: document.getElementById('offRole').value,
      term: document.getElementById('offTerm').value.trim(),
      status: document.getElementById('offStatus').value,
      next: document.getElementById('offNext').value.trim()
    });
    localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(list));
    window.closeOfficialModal();
    window.renderOfficialsTable();
  });

  window.renderOfficialsTable();
}

// 8. RESIDENTS.HTML LOGIC
function initResidentsPage() {
  const tbody = document.getElementById('residentsTableBody');
  if (!tbody) return;

  const defaultResidents = [
    { id: 'RES-10482', initials: 'JD', name: 'Juan Dela Cruz', status: 'Active', barangay: 'Baras', household: 'Zone 2 · Not Renting (Own House)', email: 'juan.delacruz@canaman.ph', phone: '0917-555-0184' },
    { id: 'RES-10483', initials: 'MC', name: 'Maria Clara Santos', status: 'Active', barangay: 'San Vicente', household: 'Zone 1 · Renting (Landlord: R. Reyes)', email: 'maria.santos@canaman.ph', phone: '0918-442-9910' },
    { id: 'RES-10484', initials: 'PR', name: 'Pedro Reyes', status: 'Active', barangay: 'Dinaga', household: 'Purok 3 · Not Renting (Own House)', email: 'pedro.reyes@canaman.ph', phone: '0919-203-7741' },
    { id: 'RES-10485', initials: 'AL', name: 'Andrea Lopez', status: 'Pending ID', barangay: 'Haring', household: 'Zone 4 · Nakikitira kay E. Lopez', email: 'andrea.lopez@canaman.ph', phone: '0920-811-3402' }
  ];

  function getResidents() {
    let list = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESIDENTS) || 'null');
    if (!list || !list.length) {
      list = defaultResidents;
      localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(list));
    }
    return list;
  }

  window.renderResidentsTable = function() {
    const list = getResidents();
    const query = (document.getElementById('residentSearchInput').value || '').toLowerCase();
    const brgyFilter = document.getElementById('residentBrgyFilter').value;
    const statusFilter = document.getElementById('residentStatusFilter').value;

    document.getElementById('resTotalCount').textContent = list.length;
    document.getElementById('resActiveCount').textContent = list.filter(r => r.status === 'Active').length;
    document.getElementById('resPendingCount').textContent = list.filter(r => r.status !== 'Active').length;

    const filtered = list.filter(r => {
      const matchQuery = r.name.toLowerCase().includes(query) || r.id.toLowerCase().includes(query) || (r.barangay || '').toLowerCase().includes(query);
      const matchBrgy = brgyFilter === 'ALL' || r.barangay === brgyFilter;
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchQuery && matchBrgy && matchStatus;
    });

    tbody.innerHTML = filtered.map(r => {
      const isActive = r.status === 'Active';
      const avatarHtml = r.photoUrl ? `<img src="${r.photoUrl}" alt="${r.name}">` : (r.initials || 'RC');
      return `
        <tr>
          <td>
            <div class="res-cell">
              <div class="avatar-circle">${avatarHtml}</div>
              <div>
                <p class="res-name">${r.name}</p>
                <p class="res-meta">${r.id}</p>
              </div>
            </div>
          </td>
          <td>
            <p style="font-weight:700;">Brgy. ${r.barangay}</p>
            <p class="res-meta">${r.household || 'Registered Resident'}</p>
          </td>
          <td>
            <p>${r.email}</p>
            <p class="res-meta">${r.phone || '0917-000-0000'}</p>
          </td>
          <td>
            <span class="status-pill ${isActive ? 'status-active' : 'status-pending'}">
              <span class="dot"></span>${r.status}
            </span>
          </td>
          <td>
            ${isActive
              ? '<span style="font-size:0.74rem;color:#64748b;font-weight:600;">Verified</span>'
              : `<button type="button" class="btn-verify" onclick="verifyResident('${r.id}')">Verify ID</button>`}
          </td>
        </tr>
      `;
    }).join('');
  };

  window.verifyResident = function(id) {
    const list = getResidents();
    const target = list.find(r => r.id === id);
    if (target) {
      target.status = 'Active';
      localStorage.setItem(STORAGE_KEYS.RESIDENTS, JSON.stringify(list));
      window.renderResidentsTable();
    }
  };

  window.exportResidentsCSV = function() {
    const list = getResidents();
    const rows = [['ID', 'Full Name', 'Barangay', 'Occupancy', 'Email', 'Phone', 'Status']];
    list.forEach(r => rows.push([r.id, `"${r.name}"`, r.barangay, `"${r.household || ''}"`, r.email, r.phone || '', r.status]));
    const csv = rows.map(e => e.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'canaman_residents_directory.csv';
    link.click();
  };

  window.renderResidentsTable();
}

// AUTO-INITIALIZE ON PAGE LOAD
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);

  initIndexPage();
  initDashboardPage();
  initRequestDocumentPage();
  initRegisterPage();
  initAddResidentPage();
  initOfficialsPage();
  initResidentsPage();
});
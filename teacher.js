/**
 * teacher.js
 * Shared JS for teacher-dashboard.html and class-teacher-dashboard.html
 */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================================
    // 1. ROLE SWITCHER DROPDOWN
    // ============================================================
    const roleSwitchBtn = document.getElementById('roleSwitchBtn');
    const roleDropdown = document.getElementById('roleDropdown');

    if (roleSwitchBtn && roleDropdown) {
        const roleIcon = roleSwitchBtn.querySelector('ion-icon[name="chevron-down-outline"]');

        function closeDropdown() {
            roleDropdown.classList.remove('opacity-100', 'scale-100');
            roleDropdown.classList.add('opacity-0', 'scale-95');
            if (roleIcon) roleIcon.style.transform = 'rotate(0deg)';
            setTimeout(() => roleDropdown.classList.add('hidden'), 200);
        }

        roleSwitchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (roleDropdown.classList.contains('hidden')) {
                roleDropdown.classList.remove('hidden');
                setTimeout(() => {
                    roleDropdown.classList.remove('opacity-0', 'scale-95');
                    roleDropdown.classList.add('opacity-100', 'scale-100');
                    if (roleIcon) roleIcon.style.transform = 'rotate(180deg)';
                }, 10);
            } else {
                closeDropdown();
            }
        });

        document.addEventListener('click', (e) => {
            if (!roleSwitchBtn.contains(e.target) && !roleDropdown.contains(e.target)) {
                closeDropdown();
            }
        });
    }

    // ============================================================
    // 2. SPA NAVIGATION
    // ============================================================
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.nav-section');

    function navigateToSection(targetId) {
        if (!targetId) return;

        // Hide all sections
        sections.forEach(s => {
            s.classList.remove('block');
            s.classList.add('hidden');
        });

        // Show target
        const target = document.getElementById(targetId);
        if (target) {
            target.classList.remove('hidden');
            target.classList.add('block');
            // Scroll to top
            window.scrollTo(0, 0);
        }

        // Update bottom nav active state
        navLinks.forEach(link => {
            if (link.tagName.toLowerCase() === 'a' && link.closest('nav')) {
                const linkTarget = link.getAttribute('data-target');
                const indicator = link.querySelector('.indicator');

                if (linkTarget === targetId || (targetId === 'class-students-section' && linkTarget === 'class-section')) {
                    link.classList.add('text-royal');
                    link.classList.remove('text-slate-400');
                    if (indicator) indicator.classList.remove('hidden');
                } else {
                    link.classList.remove('text-royal');
                    link.classList.add('text-slate-400');
                    if (indicator) indicator.classList.add('hidden');
                }
            }
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            navigateToSection(targetId);
        });
    });

    // ============================================================
    // 3. NOTIFICATION PANEL (slide-in from right)
    // ============================================================
    const notifBell = document.getElementById('notifBell');
    const notifPanel = document.getElementById('notifPanel');
    const notifBackdrop = document.getElementById('notifBackdrop');
    const notifClose = document.getElementById('notifClose');

    function openNotifPanel() {
        if (!notifPanel) return;
        notifPanel.classList.add('open');
        notifBackdrop.classList.add('open');
    }

    function closeNotifPanel() {
        if (!notifPanel) return;
        notifPanel.classList.remove('open');
        notifBackdrop.classList.remove('open');
    }

    if (notifBell) notifBell.addEventListener('click', openNotifPanel);
    if (notifClose) notifClose.addEventListener('click', closeNotifPanel);
    if (notifBackdrop) notifBackdrop.addEventListener('click', closeNotifPanel);

    // ============================================================
    // 4. GLOBAL TOAST HELPER
    // ============================================================
    function showToast(message, color = '#22c55e') {
        const toast = document.getElementById('globalToast');
        const msg = document.getElementById('globalToastMsg');
        if (!toast) return;
        if (msg) msg.textContent = message;
        toast.style.background = color;
        toast.classList.remove('opacity-0', 'pointer-events-none');
        setTimeout(() => toast.classList.add('opacity-0', 'pointer-events-none'), 3000);
    }

    // ============================================================
    // 5. ATTENDANCE CHART (Teacher Dashboard)
    // ============================================================
    const chartCtx = document.getElementById('attendanceChart');
    if (chartCtx && typeof Chart !== 'undefined') {
        new Chart(chartCtx, {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Late', 'Absent'],
                datasets: [{
                    data: [85, 10, 5],
                    backgroundColor: ['#22c55e', '#eab308', '#ef4444'],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => ` ${ctx.label}: ${ctx.raw}%`
                        }
                    }
                }
            }
        });
    }

    // ============================================================
    // 6. DYNAMIC SCORE UPLOAD WORKFLOW (Teacher Dashboard)
    // ============================================================
    const scoreClassSelect = document.getElementById('scoreClassSelect');
    const scoreSubjectSelect = document.getElementById('scoreSubjectSelect');
    const scoreEmptyState = document.getElementById('scoreEmptyState');
    const scoreStudentList = document.getElementById('scoreStudentList');
    const scoreListTitle = document.getElementById('scoreListTitle');
    const submitScoresBtn = document.getElementById('submitScoresBtn');
    const scoreConfirmOverlay = document.getElementById('scoreConfirmOverlay');
    const scoreConfirmSubtitle = document.getElementById('scoreConfirmSubtitle');
    const scoreConfirmCancel = document.getElementById('scoreConfirmCancel');
    const scoreConfirmSubmit = document.getElementById('scoreConfirmSubmit');

    // Mock student data per class
    const studentsByClass = {
        'JSS 1A': ['Adekunle Tobi', 'Ngozi Okafor', 'Musa Ibrahim', 'Amaka Chukwu', 'Seun Adeyemi'],
        'JSS 1B': ['Bello Usman', 'Chisom Eze', 'Fatima Abubakar', 'Dare Olawale'],
        'JSS 2A': ['Tunde Bakare', 'Nkechi Obi', 'Rasheed Salami', 'Blessing Ojo'],
        'SSS 2B': ['Emeka Nwosu', 'Hauwa Garba', 'Segun Badmus', 'Chidinma Igwe', 'Akin Adebayo'],
    };

    function checkAndLoadStudents() {
        if (!scoreClassSelect || !scoreSubjectSelect) return;
        const cls = scoreClassSelect.value;
        const subj = scoreSubjectSelect.value;

        if (cls && subj) {
            const students = studentsByClass[cls] || [];
            if (scoreListTitle) scoreListTitle.textContent = `${cls} — ${subj} (${students.length} students)`;

            scoreStudentList.innerHTML = '<h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3" id="scoreListTitle">' + cls + ' — ' + subj + '</h3>';

            students.forEach((name, i) => {
                const card = document.createElement('div');
                card.className = 'bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4';
                card.innerHTML = `
                    <div class="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                        </svg>
                    </div>
                    <div class="flex-1">
                        <p class="text-sm font-bold text-slate-800">${name}</p>
                        <p class="text-[10px] text-slate-400">ID: JSS1-00${i + 1}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <div class="flex flex-col items-center gap-1">
                            <span class="text-[8px] font-bold text-slate-400 uppercase">CA</span>
                            <input type="number" min="0" max="40" placeholder="0"
                                class="ca-input w-12 text-center text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg px-1 py-1.5 outline-none focus:border-royal transition-all"
                                data-student="${name}">
                        </div>
                        <div class="flex flex-col items-center gap-1">
                            <span class="text-[8px] font-bold text-slate-400 uppercase">Exam</span>
                            <input type="number" min="0" max="60" placeholder="0"
                                class="exam-input w-12 text-center text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg px-1 py-1.5 outline-none focus:border-royal transition-all">
                        </div>
                        <div class="flex flex-col items-center gap-1">
                            <span class="text-[8px] font-bold text-slate-400 uppercase">Total</span>
                            <input type="number" readonly value="0"
                                class="total-input w-12 text-center text-xs font-bold bg-blue-50 border border-blue-100 text-royal rounded-lg px-1 py-1.5 outline-none">
                        </div>
                    </div>
                `;
                scoreStudentList.appendChild(card);
            });

            // Auto-calculation and Validation
            scoreStudentList.querySelectorAll('.bg-white').forEach(card => {
                const caInput = card.querySelector('.ca-input');
                const examInput = card.querySelector('.exam-input');
                const totalInput = card.querySelector('.total-input');

                const updateTotals = () => {
                    let ca = parseFloat(caInput.value) || 0;
                    let exam = parseFloat(examInput.value) || 0;

                    if (ca > 40) { ca = 40; caInput.value = 40; }
                    if (exam > 60) { exam = 60; examInput.value = 60; }
                    if (ca < 0) { ca = 0; caInput.value = 0; }
                    if (exam < 0) { exam = 0; examInput.value = 0; }

                    totalInput.value = ca + exam;
                };

                caInput.addEventListener('input', updateTotals);
                examInput.addEventListener('input', updateTotals);
            });

            scoreEmptyState.classList.add('hidden');
            scoreStudentList.classList.remove('hidden');

            // Enable submit button
            if (submitScoresBtn) {
                submitScoresBtn.classList.remove('opacity-50', 'pointer-events-none');
            }
        } else {
            if (scoreEmptyState) scoreEmptyState.classList.remove('hidden');
            if (scoreStudentList) scoreStudentList.classList.add('hidden');
            if (submitScoresBtn) submitScoresBtn.classList.add('opacity-50', 'pointer-events-none');
        }
    }

    if (scoreClassSelect) scoreClassSelect.addEventListener('change', checkAndLoadStudents);
    if (scoreSubjectSelect) scoreSubjectSelect.addEventListener('change', checkAndLoadStudents);

    // Submit → Confirm Modal
    if (submitScoresBtn) {
        submitScoresBtn.addEventListener('click', () => {
            const cls = scoreClassSelect?.value;
            const subj = scoreSubjectSelect?.value;
            if (scoreConfirmSubtitle) {
                scoreConfirmSubtitle.textContent = `Submit scores for ${cls} — ${subj}?`;
            }
            if (scoreConfirmOverlay) scoreConfirmOverlay.classList.add('open');
        });
    }

    if (scoreConfirmCancel) {
        scoreConfirmCancel.addEventListener('click', () => {
            scoreConfirmOverlay.classList.remove('open');
        });
    }

    if (scoreConfirmSubmit) {
        scoreConfirmSubmit.addEventListener('click', () => {
            scoreConfirmOverlay.classList.remove('open');
            showToast('Scores submitted for verification!');
            // Reset form
            if (scoreClassSelect) scoreClassSelect.value = '';
            if (scoreSubjectSelect) scoreSubjectSelect.value = '';
            checkAndLoadStudents();
        });
    }

    // ============================================================
    // 7. LESSON UPLOAD (Teacher Dashboard)
    // ============================================================
    const lessonUploadForm = document.getElementById('lessonUploadForm');
    if (lessonUploadForm) {
        lessonUploadForm.addEventListener('submit', function (e) {
            e.preventDefault();
            showToast('Lesson uploaded successfully!');
            lessonUploadForm.reset();
        });
    }

    // ============================================================
    // 8. CLASS ATTENDANCE (Class Teacher Dashboard)
    // ============================================================
    const markAllPresentBtn = document.getElementById('markAllPresentBtn');
    const saveAttendanceBtn = document.getElementById('saveAttendanceBtn');

    if (markAllPresentBtn) {
        markAllPresentBtn.addEventListener('click', () => {
            document.querySelectorAll('input[type="radio"][value="present"]').forEach(r => r.checked = true);
        });
    }

    if (saveAttendanceBtn) {
        saveAttendanceBtn.addEventListener('click', () => {
            showToast('Attendance saved successfully.');
        });
    }

    // ============================================================
    // 9. REMARKS MODAL (Class Teacher Dashboard)
    // ============================================================
    const remarkModal = document.getElementById('remarkModal');
    const remarkModalOverlay = document.getElementById('remarkModalOverlay');
    const saveRemarkBtn = document.getElementById('saveRemarkBtn');

    function closeRemarkModal() {
        if (!remarkModal) return;
        remarkModal.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
        if (remarkModalOverlay) remarkModalOverlay.classList.add('opacity-0', 'pointer-events-none');
    }

    document.querySelectorAll('.open-remark-modal').forEach(btn => {
        btn.addEventListener('click', function () {
            const nameEl = this.closest('tr')?.querySelector('.student-name');
            const modalName = document.getElementById('modalStudentName');
            if (nameEl && modalName) modalName.textContent = nameEl.textContent.trim();
            if (remarkModal) remarkModal.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
            if (remarkModalOverlay) remarkModalOverlay.classList.remove('opacity-0', 'pointer-events-none');
        });
    });

    document.querySelectorAll('.close-modal-btn').forEach(btn => btn.addEventListener('click', closeRemarkModal));
    if (remarkModalOverlay) remarkModalOverlay.addEventListener('click', closeRemarkModal);

    if (saveRemarkBtn) {
        saveRemarkBtn.addEventListener('click', () => {
            closeRemarkModal();
            showToast('Remark saved successfully.');
        });
    }

    // ============================================================
    // 10. CLASS RESULTS — Subject Filter (Class Teacher Dashboard)
    // ============================================================
    const classResultSubjectSelect = document.getElementById('classResultSubjectSelect');
    const classResultsBody = document.getElementById('classResultsBody');
    const classResultsLabel = document.getElementById('classResultsLabel');
    const classResultsTable = document.getElementById('classResultsTable');

    // Mock scores per subject
    const subjectScores = {
        Mathematics: [
            { name: 'Adekunle Tobi', score: 82 },
            { name: 'Ngozi Okafor', score: 47 },
            { name: 'Musa Ibrahim', score: 76 },
            { name: 'Amaka Chukwu', score: 91 },
            { name: 'Seun Adeyemi', score: 55 },
        ],
        Physics: [
            { name: 'Adekunle Tobi', score: 68 },
            { name: 'Ngozi Okafor', score: 32 },
            { name: 'Musa Ibrahim', score: 85 },
            { name: 'Amaka Chukwu', score: 73 },
            { name: 'Seun Adeyemi', score: 49 },
        ],
        English: [
            { name: 'Adekunle Tobi', score: 75 },
            { name: 'Ngozi Okafor', score: 88 },
            { name: 'Musa Ibrahim', score: 63 },
            { name: 'Amaka Chukwu', score: 44 },
            { name: 'Seun Adeyemi', score: 79 },
        ],
        Biology: [
            { name: 'Adekunle Tobi', score: 90 },
            { name: 'Ngozi Okafor', score: 58 },
            { name: 'Musa Ibrahim', score: 72 },
            { name: 'Amaka Chukwu', score: 35 },
            { name: 'Seun Adeyemi', score: 80 },
        ],
        Chemistry: [
            { name: 'Adekunle Tobi', score: 78 },
            { name: 'Ngozi Okafor', score: 61 },
            { name: 'Musa Ibrahim', score: 50 },
            { name: 'Amaka Chukwu', score: 88 },
            { name: 'Seun Adeyemi', score: 42 },
        ],
    };

    function getBadge(score) {
        if (score >= 75) return `<span class="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-lg">Excellent</span>`;
        if (score >= 50) return `<span class="px-2 py-1 bg-yellow-100 text-yellow-700 text-[10px] font-bold rounded-lg">Average</span>`;
        return `<span class="px-2 py-1 bg-red-100 text-red-700 text-[10px] font-bold rounded-lg">Low</span>`;
    }

    function renderClassResults(subject) {
        if (!classResultsBody) return;
        const data = subjectScores[subject] || [];

        // Fade out
        if (classResultsTable) classResultsTable.classList.add('fading');

        setTimeout(() => {
            if (classResultsLabel) classResultsLabel.textContent = `${subject} Results`;

            classResultsBody.innerHTML = data.map(s => `
                <tr class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td class="p-3">
                        <div class="flex items-center gap-2">
                            <div class="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                                </svg>
                            </div>
                            <span class="font-semibold text-slate-700">${s.name}</span>
                        </div>
                    </td>
                    <td class="p-3 text-center font-bold ${s.score >= 75 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-600'}">${s.score}</td>
                    <td class="p-3 text-center">${getBadge(s.score)}</td>
                </tr>
            `).join('');

            if (classResultsTable) classResultsTable.classList.remove('fading');
        }, 200);
    }

    if (classResultSubjectSelect) {
        classResultSubjectSelect.addEventListener('change', function () {
            renderClassResults(this.value);
        });
        // Initial render
        renderClassResults(classResultSubjectSelect.value);
    }

    // ============================================================
    // 11. CLASS STUDENTS SECTION (Class Teacher Dashboard)
    // ============================================================
    const classStudentsList = document.getElementById('classStudentsList');
    const studentDetailModal = document.getElementById('studentDetailModal');
    const closeStudentDetail = document.getElementById('closeStudentDetail');

    const classStudentsData = [
        { name: 'Adekunle Tobi', id: 'JSS1-001', subjects: 'Maths, Physics, English', performance: 'Excellent', scores: [{ sub: 'Mathematics', score: 82 }, { sub: 'Physics', score: 68 }, { sub: 'English', score: 75 }], attendance: '96%', trend: '↗ Improving', remark: 'Outstanding student. Consistently top of class.' },
        { name: 'Ngozi Okafor', id: 'JSS1-002', subjects: 'Maths, Biology, English', performance: 'Low', scores: [{ sub: 'Mathematics', score: 47 }, { sub: 'Biology', score: 58 }, { sub: 'English', score: 88 }], attendance: '72%', trend: '↘ Declining', remark: 'Needs extra attention in Mathematics and attendance.' },
        { name: 'Musa Ibrahim', id: 'JSS1-003', subjects: 'Maths, Chemistry', performance: 'Average', scores: [{ sub: 'Mathematics', score: 76 }, { sub: 'Chemistry', score: 50 }], attendance: '88%', trend: '→ Stable', remark: 'Performing steadily. Room for improvement in Chemistry.' },
        { name: 'Amaka Chukwu', id: 'JSS1-004', subjects: 'Biology, Chemistry', performance: 'Excellent', scores: [{ sub: 'Biology', score: 91 }, { sub: 'Chemistry', score: 88 }], attendance: '98%', trend: '↗ Improving', remark: 'Exceptional in Sciences. Recommended for science track.' },
        { name: 'Seun Adeyemi', id: 'JSS1-005', subjects: 'Maths, Physics, Biology', performance: 'Average', scores: [{ sub: 'Mathematics', score: 55 }, { sub: 'Physics', score: 49 }, { sub: 'Biology', score: 80 }], attendance: '84%', trend: '→ Stable', remark: 'Good in Biology. Physics needs more focus.' },
    ];

    function perfBadgeClass(perf) {
        if (perf === 'Excellent') return 'bg-green-100 text-green-700';
        if (perf === 'Average') return 'bg-yellow-100 text-yellow-700';
        return 'bg-red-100 text-red-700';
    }

    if (classStudentsList) {
        classStudentsData.forEach((student, idx) => {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer';
            card.setAttribute('data-idx', idx);
            card.innerHTML = `
                <div class="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-slate-800">${student.name}</p>
                    <p class="text-[10px] text-slate-400 mt-0.5">${student.subjects}</p>
                </div>
                <span class="px-2 py-1 ${perfBadgeClass(student.performance)} text-[10px] font-bold rounded-lg flex-shrink-0">${student.performance}</span>
            `;

            card.addEventListener('click', () => openStudentDetail(idx));
            classStudentsList.appendChild(card);
        });
    }

    function openStudentDetail(idx) {
        const s = classStudentsData[idx];
        if (!s || !studentDetailModal) return;

        document.getElementById('detailStudentName').textContent = s.name;
        document.getElementById('detailAttendance').textContent = s.attendance;
        document.getElementById('detailTrend').textContent = s.trend;
        document.getElementById('detailRemark').textContent = s.remark;

        const scoresEl = document.getElementById('detailScores');
        if (scoresEl) {
            scoresEl.innerHTML = s.scores.map(sc => `
                <div class="flex items-center justify-between py-1">
                    <span class="text-xs font-semibold text-slate-600">${sc.sub}</span>
                    <div class="flex items-center gap-2">
                        <div class="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div class="h-full ${sc.score >= 75 ? 'bg-green-500' : sc.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'} rounded-full" style="width:${sc.score}%"></div>
                        </div>
                        <span class="text-xs font-bold text-slate-700 w-6 text-right">${sc.score}</span>
                    </div>
                </div>
            `).join('');
        }

        studentDetailModal.classList.add('open');
    }

    if (closeStudentDetail) {
        closeStudentDetail.addEventListener('click', () => {
            if (studentDetailModal) studentDetailModal.classList.remove('open');
        });
    }

    if (studentDetailModal) {
        studentDetailModal.addEventListener('click', (e) => {
            if (e.target === studentDetailModal) studentDetailModal.classList.remove('open');
        });
    }

});

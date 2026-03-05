


document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
});

function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            showSection(btn.dataset.section);
        });
    });

    document.querySelectorAll('.nav-btn-mobile').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn-mobile').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            showSection(btn.dataset.section);
            document.getElementById('mobileMenu').classList.remove('active');
        });
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.toggle('active');
    });
}

function showSection(name) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.getElementById(name + 'Section')?.classList.add('active');

    switch(name) {
        case 'dashboard':      loadDashboardSection();      break;
        case 'products':       loadProductsSection();       break;
        case 'employees':      loadEmployeesSection();      break;
        case 'reports':        loadReportsSection();        break;
        case 'documentation':  loadDocumentationSection();  break;
    }
}

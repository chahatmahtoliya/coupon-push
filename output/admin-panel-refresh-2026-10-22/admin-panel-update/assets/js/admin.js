/**
 * Admin Panel JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {

    // Desktop compact navigation and a focus-contained mobile drawer.
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.admin-sidebar');
    const sidebarClose = document.getElementById('sidebarClose');
    const backdrop = document.getElementById('sidebarBackdrop');
    const main = document.querySelector('.admin-main');
    const desktop = window.matchMedia('(min-width: 992px)');
    const navigationSearch = document.getElementById('adminNavigationSearch');
    const searchContainer = navigationSearch?.closest('.header-search');
    const mobileSearchSlot = document.getElementById('sidebarSearchSlot');
    let showMobileNavigation = () => {};
    let compact = false;
    try { compact = localStorage.getItem('cp-admin-sidebar-compact') === '1'; } catch (_) { /* Optional preference. */ }

    if (sidebarToggle && sidebar) {
        const updateToggle = () => {
            const expanded = desktop.matches ? !compact : sidebar.classList.contains('show');
            sidebarToggle.setAttribute('aria-expanded', String(expanded));
            sidebarToggle.setAttribute('aria-label', desktop.matches ? (compact ? 'Expand navigation' : 'Collapse navigation') : (expanded ? 'Close navigation' : 'Open navigation'));
        };
        const setDrawer = (open, restoreFocus = false) => {
            sidebar.classList.toggle('show', open);
            document.body.classList.toggle('sidebar-open', open);
            if (backdrop) backdrop.hidden = !open;
            if (main) main.inert = open;
            updateToggle();
            if (open) (sidebarClose || sidebar.querySelector('a'))?.focus();
            else if (restoreFocus) sidebarToggle.focus();
        };
        showMobileNavigation = () => setDrawer(true);
        const placeSearch = () => {
            if (!searchContainer || !mobileSearchSlot) return;
            if (desktop.matches) document.querySelector('.admin-header')?.insertBefore(searchContainer, document.querySelector('.header-actions'));
            else mobileSearchSlot.appendChild(searchContainer);
        };
        placeSearch();
        document.body.classList.toggle('sidebar-collapsed', compact);
        updateToggle();
        sidebarToggle.addEventListener('click', () => {
            if (desktop.matches) {
                compact = !compact;
                document.body.classList.toggle('sidebar-collapsed', compact);
                try { localStorage.setItem('cp-admin-sidebar-compact', compact ? '1' : '0'); } catch (_) { /* Optional preference. */ }
                updateToggle();
            } else setDrawer(!sidebar.classList.contains('show'), true);
        });
        sidebarClose?.addEventListener('click', () => setDrawer(false, true));
        backdrop?.addEventListener('click', () => setDrawer(false, true));
        desktop.addEventListener('change', () => { placeSearch(); setDrawer(false); });
        document.addEventListener('keydown', event => {
            if (!desktop.matches && sidebar.classList.contains('show')) {
                if (event.key === 'Escape') { event.preventDefault(); setDrawer(false, true); }
                if (event.key === 'Tab') {
                    const links = Array.from(sidebar.querySelectorAll('a[href], button:not([disabled])')).filter(el => !el.closest('[hidden]') && el.getClientRects().length);
                    const first = links[0], last = links[links.length - 1];
                    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
                    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
                }
            }
        });
    }

    const navItems = Array.from(document.querySelectorAll('.sidebar-nav .nav-item'));
    const navSections = Array.from(document.querySelectorAll('.sidebar-nav .nav-section'));
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
        const label = link.querySelector('span')?.textContent.trim();
        if (label) { link.title = label; link.setAttribute('aria-label', label); }
        if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
    });
    if (navigationSearch) {
        navigationSearch.addEventListener('input', () => {
            const query = navigationSearch.value.trim().toLocaleLowerCase();
            if (query && compact && desktop.matches) {
                compact = false;
                document.body.classList.remove('sidebar-collapsed');
                sidebarToggle?.setAttribute('aria-expanded', 'true');
                sidebarToggle?.setAttribute('aria-label', 'Collapse navigation');
            }
            navItems.forEach(item => { item.hidden = !item.textContent.toLocaleLowerCase().includes(query); });
            navSections.forEach(section => {
                let next = section.nextElementSibling, visible = false;
                while (next && !next.classList.contains('nav-section')) {
                    if (next.classList.contains('nav-item') && !next.hidden) visible = true;
                    next = next.nextElementSibling;
                }
                section.hidden = !visible;
            });
            const empty = document.getElementById('adminNavigationEmpty');
            if (empty) empty.hidden = navItems.some(item => !item.hidden);
        });
        document.addEventListener('keydown', event => {
            const editing = event.target.closest('input, textarea, select, [contenteditable="true"]');
            if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey && !document.body.classList.contains('sidebar-open')) {
                event.preventDefault();
                if (!desktop.matches) showMobileNavigation();
                navigationSearch.focus();
            }
            if (event.key === 'Escape' && document.activeElement === navigationSearch) {
                navigationSearch.value = ''; navigationSearch.dispatchEvent(new Event('input')); navigationSearch.blur();
            }
        });
    }

    // Validation and result messages stay visible until the admin dismisses them.
    document.querySelectorAll('.alert').forEach(alert => {
        if (!alert.hasAttribute('role')) alert.setAttribute('role', alert.classList.contains('alert-danger') ? 'alert' : 'status');
    });

    document.querySelectorAll('.table .btn').forEach(button => {
        if (button.textContent.trim() || button.hasAttribute('aria-label')) return;
        const icon = button.querySelector('i');
        const action = icon?.classList.contains('fa-edit') ? 'Edit' : icon?.classList.contains('fa-trash') ? 'Delete' : icon?.classList.contains('fa-eye') ? 'View' : '';
        const item = button.closest('tr')?.querySelector('.fw-medium')?.textContent.trim() || 'item';
        if (action) { button.setAttribute('aria-label', `${action} ${item}`); button.title = `${action} ${item}`; }
    });

    // Confirm delete actions
    const deleteButtons = document.querySelectorAll('[data-confirm]');
    deleteButtons.forEach(function (button) {
        button.addEventListener('click', function (e) {
            if (!confirm(this.dataset.confirm || 'Are you sure?')) {
                e.preventDefault();
            }
        });
    });

    // Image preview before upload
    const imageInputs = document.querySelectorAll('input[type="file"][accept*="image"]');
    imageInputs.forEach(function (input) {
        input.addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    // Find or create preview element
                    let preview = input.parentElement.querySelector('.image-preview');
                    if (!preview) {
                        preview = document.createElement('img');
                        preview.classList.add('image-preview', 'mt-2');
                        preview.style.cssText = 'max-width: 150px; border-radius: 8px;';
                        input.parentElement.appendChild(preview);
                    }
                    preview.src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    });

    // Form validation styling
    const forms = document.querySelectorAll('form');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });

    // Slug generator from title
    const nameInputs = document.querySelectorAll('input[name="name"], input[name="title"]');
    nameInputs.forEach(function (input) {
        const slugInput = document.querySelector('input[name="slug"]');
        if (slugInput && !slugInput.value) {
            input.addEventListener('input', function () {
                slugInput.value = createSlug(this.value);
            });
        }
    });

});

/**
 * Create URL slug from string
 */
function createSlug(str) {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Format number with commas
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Opening and closing the career dropdown menus.
function setMenuOpen(menu, arrow, open) {
    menu.classList.toggle('hidden', !open);
    arrow.classList.toggle('rotate-180', open);
}

function toggleMiniDropdown(e, menuId, arrowId) {
    e.stopPropagation();
    const dropdown = document.getElementById(menuId);
    const wasHidden = dropdown.classList.contains('hidden');

    // Close all other mini-dropdowns first
    document.querySelectorAll('.section-career-picker').forEach(container => {
        const sectionId = container.getAttribute('data-section-id');
        if (`menu-${sectionId}` !== menuId) {
            setMenuOpen(document.getElementById(`menu-${sectionId}`), document.getElementById(`arrow-${sectionId}`), false);
        }
    });

    setMenuOpen(dropdown, document.getElementById(arrowId), wasHidden);
}

// A click anywhere else closes every open section menu.
function closeCareerMenus(e) {
    document.querySelectorAll('.section-career-picker').forEach(container => {
        const sectionId = container.getAttribute('data-section-id');
        const menu = document.getElementById(`menu-${sectionId}`);
        if (!menu.contains(e.target) && !menu.previousElementSibling.contains(e.target)) {
            setMenuOpen(menu, document.getElementById(`arrow-${sectionId}`), false);
        }
    });
}

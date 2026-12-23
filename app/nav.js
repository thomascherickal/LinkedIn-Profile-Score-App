// Section navigation and scroll spy.
function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        
        // Highlight active button immediately
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`nav-${sectionId}`).classList.add('active');
    }
}

function setupScrollSpy() {
    const sections = document.querySelectorAll('.section-panel');
    const navButtons = document.querySelectorAll('.tab-btn');

    window.addEventListener('scroll', () => {
        let currentSectionId = "importer-section";
        let minDistance = Infinity;

        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const distance = Math.abs(rect.top - 120); // target vertical check offset
            if (distance < minDistance && rect.bottom > 150) {
                minDistance = distance;
                currentSectionId = section.id;
            }
        });

        navButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.id === `nav-${currentSectionId}`) {
                btn.classList.add('active');
            }
        });
    });
}

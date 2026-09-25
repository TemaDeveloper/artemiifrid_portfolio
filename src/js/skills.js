/**
 * Renders resume-backed skills in the site's terminal style.
 */
function initSkills() {
    const container = document.querySelector('.skills-container');
    if (!container) return;

    const categories = [
        { name: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'Dart', 'SQL'] },
        { name: 'Frameworks', items: ['FastAPI', 'React', 'Next.js', 'Express', 'Spring Boot', 'Flutter'] },
        { name: 'Data & AI', items: ['PostgreSQL', 'Prisma', 'SQLAlchemy', 'MongoDB', 'OpenAI APIs', 'Embeddings', 'Vector Search'] },
        { name: 'Testing & Cloud', items: ['Pytest', 'Vitest', 'JUnit', 'Mockito', 'Docker', 'AWS', 'Azure', 'Vercel', 'GitHub Actions'] },
    ];

    container.innerHTML = '';
    const output = document.createElement('div');
    output.className = 'neofetch-output';

    const ascii = document.createElement('div');
    ascii.className = 'neofetch-ascii';
    ascii.textContent = '    ___    ______\n   /   |  / ____/\n  / /| | / /_\n / ___ |/ __/\n/_/  |_/_/';
    output.appendChild(ascii);

    const info = document.createElement('div');
    info.className = 'neofetch-info';
    categories.forEach(category => {
        const block = document.createElement('div');
        block.className = 'skill-category-block';

        const title = document.createElement('div');
        title.className = 'skill-category-title';
        title.textContent = category.name;
        block.appendChild(title);

        const list = document.createElement('div');
        list.className = 'skill-list';
        category.items.forEach(skill => {
            const tag = document.createElement('span');
            tag.className = 'tech-tag';
            tag.textContent = skill;
            list.appendChild(tag);
        });
        block.appendChild(list);
        info.appendChild(block);
    });

    output.appendChild(info);
    container.appendChild(output);
}

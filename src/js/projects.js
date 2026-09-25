/**
 * Projects module
 * Handles projects display with terminal-style cards and filtering
 */

function initProjects() {
  const projectsContainer = document.querySelector(".projects-grid");
  const filterButtons = document.querySelectorAll(".filter-cmd");

  if (!projectsContainer) return;

  const projects = [
    {
      id: 11,
      title: "Landfield",
      description:
        "A language-learning platform connecting tutor scheduling, live lessons, learning tasks, and homework. Built tutor-reviewed AI lesson summaries and task workflows with evidence-based progress, privacy controls, and localization across 43 languages.",
      image: "",
      category: "web",
      technologies: ["React", "TypeScript", "Express", "Prisma", "PostgreSQL", "AI"],
      liveLink: "https://landfield.eu/",
      sourceLink: "",
    },
    {
      id: 12,
      title: "Personal Planner",
      description:
        "An open-source planning app built with Next.js, React, TypeScript, and MongoDB across 13 tracking areas. Includes OAuth, multi-provider AI onboarding, and semantic template search with OpenAI embeddings and MongoDB Atlas Vector Search.",
      image: "",
      category: "web",
      technologies: ["Next.js", "React", "TypeScript", "MongoDB", "OAuth", "Vector Search"],
      liveLink: "",
      sourceLink: "https://github.com/TemaDeveloper/personal_planner",
    },
    {
      id: 1,
      title: "Reflectif",
      description:
        "An AI application for understanding the emotional tone of conversations. Built AssemblyAI speaker diarization, a Backboard layer for long-term chat memory, and Gemini-powered onboarding that connects user context to personalized feedback.",
      image: "assets/reflectif.png",
      category: "backend",
      technologies: [
        "RAG",
        "AssemblyAI",
        "Gemini API",
        "LLM",
        "Python",
        "Data Pipelines",
        "AI/ML",
      ],
      liveLink: "https://reflectif.org/",
      sourceLink: "https://github.com/kechprog/cxc",
    },
    {
      id: 2,
      title: "AI Financial Company",
      description:
        "Developed backend and frontend features for Azure-hosted financial services using Spring Boot, JavaScript, and Docker. Built containerized CI/CD workflows and JUnit/Mockito tests to improve release consistency.",
      image: "assets/ai-financial-logo.jpg",
      category: "web",
      technologies: [
        "Spring Boot",
        "JavaScript",
        "Docker",
        "Azure",
        "CI/CD",
        "JUnit",
        "Mockito",
        "REST API",
        "Agile/Scrum",
      ],
      liveLink: "https://aifinancial.ca/",
      sourceLink: "",
    },
    {
      id: 3,
      title: "SparkEyes",
      description:
        "Led development of a cross-platform mobile app using Flutter and BLoC for both iOS and Android, enhancing social connectivity through innovative features. Designed backend integrations with Spring Boot and REST APIs, integrated Firebase for real-time data and authentication, and contributed to UI design using Figma in an Agile/Scrum environment.",
      image: "assets/logo.jpg",
      category: "mobile",
      technologies: [
        "Flutter",
        "BLoC",
        "Spring Boot",
        "REST APIs",
        "Firebase",
        "Jira",
        "Figma",
        "Agile/Scrum",
        "Android",
        "iOS",
      ],
      liveLink: "https://spark-eyes.com/",
      sourceLink: "",
    },
    {
      id: 4,
      title: "Donutly (Open-Source)",
      description:
        "An open-source personal library where users can add and share books they have read. The project is designed to be a collaborative platform, encouraging community contributions to improve its features and resolve issues under an open-source license.",
      image: "assets/donutly-logo.png",
      category: "web",
      technologies: [
        "Spring Boot",
        "TypeScript",
        "GitHub Actions",
        "Docker",
        "AWS (EC2, S3)",
        "JWT",
        "OAuth 2.0",
        "REST API",
        "Nginx",
        "Kubernetes",
        "Redis",
        "PostgreSQL",
      ],
      liveLink: "",
      sourceLink: "https://github.com/TemaDeveloper/library_proj",
    },
    {
      id: 5,
      title: "Modern Portfolio",
      description:
        "A website for a construction company to automatically manage, update, and share projects with clients. Features include filtering by date and location, and a clean, modern user interface.",
      image: "assets/portfolio.png",
      category: "web",
      technologies: [
        "Rust - Axum",
        "JavaScript",
        "HTML5",
        "CSS3",
        "Flutter",
        "AWS",
        "Docker",
        "Amazon S3",
      ],
      liveLink: "",
      sourceLink:
        "https://github.com/TemaDeveloper/portfolio_volodymyr_constructor_company",
    },
    {
      id: 6,
      title: "Spectra (Pet Project)",
      description:
        "An end-to-end encrypted chat application where users can communicate privately within groups and one-on-one. The project focuses on robust security and real-time messaging.",
      image: "assets/spectra.png",
      category: "backend",
      technologies: [
        "RSA encryption",
        "Rust - Axum",
        "JWT",
        "WebSockets - Socketioxide",
        "Amazon S3",
        "Redis",
        "PostgreSQL",
      ],
      liveLink: "",
      sourceLink: "https://github.com/TemaDeveloper/spectra",
    },
    {
      id: 7,
      title: "Blog Project (Pet Project)",
      description:
        "A backend project focused on establishing secure authentication and authorization services using OAuth 2.0. It serves as a foundational service for a blogging platform.",
      image: "assets/auth.png",
      category: "backend",
      technologies: [
        "OAuth 2.0",
        "Rust - Axum",
        "Amazon S3",
        "Docker",
        "PostgreSQL",
        "Redis",
      ],
      liveLink: "",
      sourceLink: "https://github.com/TemaDeveloper/blog_proj",
    },
    {
      id: 8,
      title: "BusTourApp",
      description:
        "Developed a demo guide app as a freelance project for a startup. The application provides tour information and leverages a robust backend for data management.",
      image: "assets/bustourapp.png",
      category: "mobile",
      technologies: [
        "Java - Android",
        "Rust",
        "REST API",
        "JWT",
        "Docker",
        "PostgreSQL",
      ],
      liveLink: "",
      sourceLink: "",
    },
    {
      id: 9,
      title: "CookeryDays",
      description:
        "A cooking application where users can upload, share, like, and save their favorite recipes. The app features a beautiful UI and a robust backend to attract and retain users.",
      image: "assets/cookery-days.png",
      category: "mobile",
      technologies: [
        "Flutter",
        "PocketBase",
        "Android",
        "iOS",
        "REST API",
        "Material Design",
        "UI/UX",
      ],
      liveLink: "",
      sourceLink: "https://github.com/TemaDeveloper/flutter_demo",
    },
    {
      id: 10,
      title: "NightCaps",
      description:
        "A startup project to help people improve their sleep. The application includes features for contacting psychologists and taking surveys, as part of its comprehensive suite of wellness services.",
      image: "assets/nightcaps_logo.png",
      category: "web",
      technologies: ["Flutter", "iOS", "Web", "Firebase", "Jira"],
      liveLink: "",
      sourceLink: "",
    },
  ];

  // Render all projects initially
  renderProjects(projects, projectsContainer);

  // Add filter functionality
  if (filterButtons.length > 0) {
    addFilterFunctionality(filterButtons, projects, projectsContainer);
  }
}

/**
 * Renders projects as terminal-style cards
 */
function renderProjects(projects, container) {
  container.innerHTML = "";

  if (projects.length === 0) {
    container.innerHTML =
      '<p class="no-projects">No files found matching the selected filter.</p>';
    return;
  }

  projects.forEach((project) => {
    const projectCard = document.createElement("div");
    projectCard.className = "project-card";
    projectCard.setAttribute("data-category", project.category);

    const linksHTML =
      project.liveLink || project.sourceLink
        ? `
            <div class="project-overlay">
                <div class="project-links">
                    ${project.liveLink
                      ? `<a href="${project.liveLink}" class="project-link" target="_blank" title="View Live">
                        <i class="fas fa-external-link-alt"></i>
                    </a>`
                      : ""}
                    ${project.sourceLink
                      ? `<a href="${project.sourceLink}" class="project-link" target="_blank" title="View Source">
                        <i class="fab fa-github"></i>
                    </a>`
                      : ""}
                </div>
            </div>
        `
        : "";

    const fileName = project.title.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');

    projectCard.innerHTML = `
            <div class="project-card-header">
                <span class="project-file-icon">-rw-r--r--</span>
                <span class="project-file-name">${fileName}/</span>
            </div>
            <div class="project-image">
                ${project.image
                  ? `<img src="${project.image}" alt="${project.title}">`
                  : `<div class="project-image-label" role="img" aria-label="${project.title}">${project.title}</div>`}
                ${linksHTML}
            </div>
            <div class="project-info">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.description}</p>
                <div class="project-technologies">
                    ${project.technologies
                      .map((tech) => `<span class="tech-tag">${tech}</span>`)
                      .join("")}
                </div>
            </div>
        `;

    container.appendChild(projectCard);
  });
}

/**
 * Adds filtering functionality to category buttons
 */
function addFilterFunctionality(buttons, projects, container) {
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const filter = button.getAttribute("data-filter");
      const filteredProjects =
        filter === "all"
          ? projects
          : projects.filter((project) => project.category === filter);

      renderProjects(filteredProjects, container);
    });
  });
}

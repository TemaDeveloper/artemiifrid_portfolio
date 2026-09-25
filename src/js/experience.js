/**
 * Experience module
 * Renders work experience as git-log style entries
 */

function initExperience() {
  const container = document.getElementById("experience-container");
  if (!container) return;

  const experiences = [
    {
      id: 1,
      title: "Software Engineer",
      company: "Wuzzals",
      period: "May 2026 - Present",
      description:
        "Building services and learner analytics for a literacy platform.",
      responsibilities: [
        "Built Python and FastAPI services for writing and sentence activities, result tracking, and React learner analytics.",
        "Implemented six-dimension word-knowledge scoring with per-word APIs and student dashboards.",
        "Designed immutable word-exposure records and student-scoped analytics; strengthened authentication, CSRF protection, tests, and staging CI/CD.",
      ],
      technologies: [
        "Python", "FastAPI", "PostgreSQL", "React", "Pytest", "Docker",
      ],
    },
    {
      id: 2,
      title: "Software Engineer",
      company: "Granularity",
      period: "June 2026 - Present",
      description:
        "Building trend intelligence dashboards, search, and regional data experiences.",
      responsibilities: [
        "Delivered responsive trend dashboards, search, and marketing pages with Next.js, React, TypeScript, and authenticated APIs.",
        "Reduced TikTok and YouTube trend loading from about 41 seconds to 2 seconds and regional live search from 59 seconds to 2 seconds.",
        "Built US and Canada regional drilldowns, organization-scoped file workflows, and an authenticated weekly search-data export API.",
      ],
      technologies: [
        "Next.js", "React", "TypeScript", "PostgreSQL", "Prisma", "OpenAI APIs",
      ],
    },
    {
      id: 3,
      title: "Co-Founder & Lead Engineer",
      company: "Persona AI",
      period: "2026 - Present",
      description:
        "Building an AI product for creator conversations and automation.",
      responsibilities: [
        "Built the core platform, bot infrastructure, and deployment pipeline.",
        "Worked on onboarding and controls for consistent conversation behavior.",
      ],
      technologies: ["Full-Stack Development", "AI", "Automation", "Infrastructure"],
    },
    {
      id: 4,
      title: "Full-Stack Developer Intern",
      company: "AI Financial Company",
      period: "September 2025 - January 2026",
      description:
        "Developed backend and frontend features for Azure-hosted financial services.",
      responsibilities: [
        "Developed features using Spring Boot, JavaScript, and Docker.",
        "Built containerized CI/CD workflows and JUnit/Mockito tests to improve release consistency.",
      ],
      technologies: ["Spring Boot", "JavaScript", "Docker", "Azure", "JUnit", "Mockito"],
    },
    {
      id: 5,
      title: "LLM Trainer",
      company: "Outlier",
      period: "November 2025 - February 2026",
      description: "Evaluated and improved large language model responses.",
      responsibilities: [
        "Reviewed model outputs for factual correctness, logical consistency, and linguistic precision.",
        "Used human feedback methods to improve reasoning accuracy and response quality.",
      ],
      technologies: ["LLM", "RLHF", "Model Evaluation"],
    },
    {
      id: 6,
      title: "Software Developer",
      company: "SparkEyes",
      period: "January 2025 - October 2025",
      description:
        "Developed a cross-platform mobile application.",
      responsibilities: [
        "Led Flutter and BLoC app development and integrated Spring Boot REST APIs.",
        "Integrated Firebase authentication and real-time data services.",
      ],
      technologies: ["Flutter", "BLoC", "Spring Boot", "REST APIs", "Firebase"],
    },
  ];

  renderGitLog(experiences, container);
}

/**
 * Renders experiences as git-log style entries
 */
function renderGitLog(experiences, container) {
  container.innerHTML = "";

  const hashes = ["e3d7f1a", "f4a2c1d", "b7e3d9a", "c1f8e2b", "a9d4f7c", "e6b1a3d", "d2c9e5f", "8a7b6c1"];

  experiences.forEach((exp, index) => {
    const entry = document.createElement("div");
    entry.className = "git-log-entry";
    if (index >= 3) entry.classList.add("hidden-entry");

    const hash = hashes[index] || ("x" + exp.id + "a3b2c").substring(0, 7);
    const branchName = exp.company.toLowerCase().replace(/\s+/g, "-").replace(/[()]/g, "");

    entry.innerHTML = `
      <div class="git-log-header">
        <span class="git-hash">${hash}</span>
        <span class="git-branch">(${branchName})</span>
        <span class="git-msg">${exp.title} @ ${exp.company}</span>
        <span class="git-date">${exp.period}</span>
      </div>
      <div class="git-log-details" id="exp-details-${exp.id}">
        <p>${exp.description}</p>
        <div class="git-diff">
          ${exp.responsibilities.map(r => `<div class="diff-line">${r}</div>`).join("")}
        </div>
        <div class="tech-tags">${exp.technologies.map(t => `<span class="tech-tag">${t}</span>`).join("")}</div>
      </div>
    `;

    // Click header to expand/collapse details
    const header = entry.querySelector(".git-log-header");
    header.addEventListener("click", (e) => {
      e.stopPropagation();
      const details = entry.querySelector(".git-log-details");
      details.classList.toggle("expanded");
    });

    container.appendChild(entry);
  });

  // Show More / Show Less button
  if (experiences.length > 3) {
    const showMoreBtn = document.createElement("button");
    showMoreBtn.className = "btn-show-more";
    showMoreBtn.textContent = "-- press ENTER for more --";
    container.appendChild(showMoreBtn);

    showMoreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      container.classList.toggle("timeline-expanded");
      if (container.classList.contains("timeline-expanded")) {
        showMoreBtn.textContent = "-- show less --";
      } else {
        showMoreBtn.textContent = "-- press ENTER for more --";
      }
    });
  }
}

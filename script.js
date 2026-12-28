"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const currentYear = document.querySelector("#current-year");

document.documentElement.classList.add("js", "is-loading");

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

const finishLoading = () => {
  document.documentElement.classList.remove("is-loading");
  document.documentElement.classList.add("is-loaded");
};

window.addEventListener("load", finishLoading, { once: true });
window.setTimeout(finishLoading, 1600);

const readingProgress = document.querySelector(".reading-progress span");
let progressFrame = 0;

const updateReadingProgress = () => {
  progressFrame = 0;
  if (!readingProgress) return;

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  readingProgress.style.width = `${Math.min(progress, 100)}%`;
};

window.addEventListener(
  "scroll",
  () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(updateReadingProgress);
  },
  { passive: true }
);

window.addEventListener("resize", updateReadingProgress);
updateReadingProgress();

const navigationLinks = Array.from(document.querySelectorAll(".navigation a[href^='#']"));
const observedSections = Array.from(document.querySelectorAll("main section[id]"));

if ("IntersectionObserver" in window && observedSections.length) {
  const activeSectionObserver = new IntersectionObserver((entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

    if (!visibleEntry) return;

    navigationLinks.forEach((link) => {
      if (link.hash === `#${visibleEntry.target.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-25% 0px -65% 0px", threshold: [0, 0.1, 0.25, 0.5] });

  observedSections.forEach((section) => activeSectionObserver.observe(section));
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(
  ".section-heading, .about-grid, .principles, .skills-dashboard, .project-filters, .project-card, .lab-panel, .journey-list, .resume-card, .contact-section > *"
);

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  revealTargets.forEach((target) => {
    target.classList.add("reveal-item");
    revealObserver.observe(target);
  });
}

const projectDetails = {
  "vba-cleanup": {
    category: "PROCESS AUTOMATION",
    title: "Monthly data clean-up automation",
    overview:
      "A plain Excel VBA tool that cleans a recurring monthly batch of Excel files and writes the output files in the format the next step requires. It handles about 450 files a month and my team uses it. No AI runs inside the tool: Claude helped write the VBA, while I designed the process and the rules.",
    problem:
      "A quarterly demand and capacity review showed this clean-up was one of the most time-consuming processes. Each file took about 7 minutes by hand, which is about 52.5 hours a month, and the rules differed by product.",
    tools: ["Excel", "VBA", "Process mapping", "Claude (AI-assisted build)"],
    validation:
      "I drew the process map, then explained to Claude step by step what happens, the rules for each column and every product, and the output files required. I ran each version and compared every output file with one prepared by hand. The tool went from version 1.0 to 2.7 over about three weeks, as I found product-specific rules and scenarios I had missed.",
    result:
      "About 7 minutes per file became about 20 seconds in ideal conditions: 52.5 hours a month down to 2.5, roughly 95% less, or about 600 hours a year. The figures are 7 minutes and 20 seconds multiplied by about 450 files. In practice, slow downstream systems and errors in the source data can add time. My team was hesitant at first and comfortable after a month of use.",
    lessons:
      "Be very specific up front. Early versions will not be perfect, so test every version and read the code when something breaks.",
    next:
      "Automating the manual upload step that follows, using Python.",
    workflow: [
      "Monthly batch of Excel files",
      "VBA applies the rules for each product",
      "Output files written in the required format",
      "Checked against hand-made output",
      "Handed on for the next step"
    ],
    impact: {
      unit: "HOURS A MONTH",
      before: 52.5,
      after: 2.5,
      beforeLabel: "By hand · 7 min per file",
      afterLabel: "With the tool · 20 sec per file",
      note: "About 450 files a month. Ideal conditions."
    },
    demoNote:
      "The repository holds an independent demo built with synthetic data. It is not employer code or data."
  },

  "power-query-mapper": {
    category: "WORKFLOW AUTOMATION",
    title: "Power Query data mapper",
    overview:
      "An Excel Power Query tool that merges two source files, maps the rows and columns needed, and produces an upload-ready output file. It replaces repetitive manual lookups. I use it myself and it is not shared with my team.",
    problem:
      "The process relied on manual VLOOKUPs between separate Excel files to retrieve and map the required data. It was time-consuming, prone to human error, and had to be repeated every time new data arrived.",
    tools: ["Excel", "Power Query", "Data mapping"],
    result:
      "Refreshing the data replaces rebuilding lookup formulas by hand. I have not measured the time saved, so I am not quoting a figure.",
    lessons:
      "Separating the transformation logic from the source files makes a mapping easier to maintain, refresh and reuse.",
    next:
      "Looking for a better automation approach, which is why it remains a personal tool for now.",
    workflow: [
      "Statement file and system extract",
      "Power Query merges and matches records",
      "Required rows and columns mapped",
      "Upload-ready output file"
    ],
    demoNote:
      "An independent demo using synthetic data is planned. No employer data will be published."
  },

  "cookbook-agent": {
    category: "AI AGENT",
    title: "Cookbook agent",
    overview:
      "A personal Microsoft Copilot agent with my own recipe library. I share screenshots of recipes, the agent reads them and the library grows, and when I ask what to cook it recommends something from the library.",
    problem:
      "My recipes were scattered across notes, saved websites and screenshots, which made it hard to decide what to cook.",
    tools: ["Microsoft Copilot", "AI agents", "Prompt engineering"],
    workflow: [
      "Recipe screenshots shared with the agent",
      "Agent reads them into the library",
      "I ask what to cook",
      "Agent recommends from the library"
    ],
    demoNote: "A personal project, so there is no repository to share."
  },

  "portfolio-website": {
    category: "WEB DEVELOPMENT",
    title: "Portfolio website",
    overview:
      "This website: a static site hosted on GitHub Pages and written in HTML, CSS and JavaScript. I built the first version with Microsoft Copilot and have since redesigned it with Claude.",
    problem:
      "I wanted a place to show my work, and I wanted to understand how a website is built instead of starting from a template.",
    tools: ["HTML", "CSS", "JavaScript", "Git and GitHub", "GitHub Pages", "Microsoft Copilot", "Claude"],
    lessons:
      "It taught me the basics of HTML and JavaScript, how a site is structured, and how GitHub Pages publishes it.",
    workflow: [
      "Write the HTML, CSS and JavaScript",
      "Keep the files in a GitHub repository",
      "GitHub Pages publishes the site"
    ],
    demoNote: "The repository is private for now."
  }
};

const projectCards = Array.from(document.querySelectorAll(".project-open"));
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const projectCount = document.querySelector("#project-count");
const projectDialog = document.querySelector(".project-dialog");
const dialogClose = document.querySelector(".dialog-close");
let lastProjectTrigger = null;

const dialogFields = {
  category: document.querySelector("#dialog-category"),
  title: document.querySelector("#dialog-title"),
  overview: document.querySelector("#dialog-overview"),
  problem: document.querySelector("#dialog-problem"),
  tools: document.querySelector("#dialog-tools"),
  validation: document.querySelector("#dialog-validation"),
  result: document.querySelector("#dialog-result"),
  lessons: document.querySelector("#dialog-lessons"),
  next: document.querySelector("#dialog-next")
};

const workflowPanel = document.querySelector("#dialog-workflow-panel");
const workflowList = document.querySelector("#dialog-workflow");
const impactPanel = document.querySelector("#dialog-impact-panel");
const impactBars = document.querySelector("#dialog-impact");
const impactUnit = document.querySelector("#dialog-impact-unit");
const impactNote = document.querySelector("#dialog-impact-note");

const setBlock = (name, field, text) => {
  const block = document.querySelector(`.dialog-block[data-block="${name}"]`);
  if (field) field.textContent = text || "";
  if (block) block.hidden = !text;
};

const repositoryLink = document.querySelector("#dialog-repository");
const repositoryNote = document.querySelector("#repository-note");

if (projectCards.length && filterButtons.length && projectCount) {
  filterButtons.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const filter = filterButton.dataset.filter;
      let visibleCount = 0;

      filterButtons.forEach((button) => {
        const isActive = button === filterButton;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(" ").filter(Boolean);
        const isVisible = filter === "all" || categories.includes(filter);
        card.hidden = !isVisible;

        if (isVisible) visibleCount += 1;
      });

      projectCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}. Employer systems, files and data are never shown. Demos use synthetic data and are built independently.`;
    });
  });
}

if (projectDialog instanceof HTMLDialogElement && dialogClose) {
  projectCards.forEach((card) => {
    card.addEventListener("click", () => {
      const project = projectDetails[card.dataset.project];
      if (!project) return;

      lastProjectTrigger = card;
      dialogFields.category.textContent = project.category;
      dialogFields.title.textContent = project.title;
      setBlock("overview", dialogFields.overview, project.overview);
      setBlock("problem", dialogFields.problem, project.problem);
      setBlock("validation", dialogFields.validation, project.validation);
      setBlock("result", dialogFields.result, project.result);
      setBlock("lessons", dialogFields.lessons, project.lessons);
      setBlock("next", dialogFields.next, project.next);

      const toolsBlock = document.querySelector('.dialog-block[data-block="tools"]');
      const tools = project.tools || [];
      if (toolsBlock) toolsBlock.hidden = tools.length === 0;
      dialogFields.tools.replaceChildren(
        ...tools.map((tool) => {
          const tag = document.createElement("span");
          tag.textContent = tool;
          return tag;
        })
      );

      if (workflowPanel && workflowList) {
        const steps = project.workflow || [];
        workflowPanel.hidden = steps.length === 0;
        workflowList.replaceChildren(
          ...steps.map((step) => {
            const item = document.createElement("li");
            item.textContent = step;
            return item;
          })
        );
      }

      if (impactPanel && impactBars) {
        const impact = project.impact;
        impactPanel.hidden = !impact;
        impactBars.replaceChildren();
        if (impact) {
          impactUnit.textContent = impact.unit;
          impactNote.textContent = impact.note || "";
          [
            { label: impact.beforeLabel, value: impact.before, kind: "before" },
            { label: impact.afterLabel, value: impact.after, kind: "after" }
          ].forEach((row) => {
            const wrapper = document.createElement("div");
            wrapper.className = "impact-row";

            const caption = document.createElement("div");
            caption.className = "impact-caption";
            const name = document.createElement("span");
            name.textContent = row.label;
            const figure = document.createElement("strong");
            figure.textContent = `${row.value} h`;
            caption.append(name, figure);

            const track = document.createElement("div");
            track.className = "impact-track";
            const bar = document.createElement("span");
            bar.className = `impact-bar impact-${row.kind}`;
            bar.style.width = `${Math.max((row.value / impact.before) * 100, 3)}%`;
            track.append(bar);

            wrapper.append(caption, track);
            impactBars.append(wrapper);
          });
        }
      }

      const repository = card.dataset.repository;
      if (repositoryLink instanceof HTMLAnchorElement && repositoryNote) {
        if (repository && /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(repository)) {
          repositoryLink.href = repository;
          repositoryLink.hidden = false;
          repositoryNote.hidden = true;
        } else {
          repositoryLink.removeAttribute("href");
          repositoryLink.hidden = true;
          repositoryNote.textContent = project.demoNote || "";
          repositoryNote.hidden = !project.demoNote;
        }
      }

      projectDialog.showModal();
      dialogClose.focus();
    });
  });

  dialogClose.addEventListener("click", () => projectDialog.close());
  projectDialog.addEventListener("click", (event) => {
    if (event.target === projectDialog) {
      projectDialog.close();
    }
  });

  projectDialog.addEventListener("close", () => {
    if (lastProjectTrigger instanceof HTMLElement) {
      lastProjectTrigger.focus();
    }
  });
}

const journeyToggles = Array.from(document.querySelectorAll(".journey-toggle"));

journeyToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    const detailId = toggle.getAttribute("aria-controls");
    const detail = detailId ? document.getElementById(detailId) : null;

    if (!(detail instanceof HTMLElement)) return;

    toggle.setAttribute("aria-expanded", String(!expanded));
    detail.hidden = expanded;
  });
});

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");

if (contactForm instanceof HTMLFormElement && contactStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const contactEmail = document.body.dataset.contactEmail?.trim();
    if (!contactEmail) {
      contactStatus.textContent = "The contact form needs a verified destination email. Set data-contact-email on the body element before publishing.";
      return;
    }

    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") ?? "").trim();
    const sender = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${sender}`);

    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    contactStatus.textContent = "Your email draft is ready in your default mail application.";
  });
}

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });
}

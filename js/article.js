/* ========================================
   ARTICLE TOC
   自動目次生成・スクロール連動
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  const articleBody = document.querySelector("#article-body");

  const desktopToc = document.querySelector(".article-toc-desktop");
  const mobileToc = document.querySelector(".article-toc-mobile");

  if (!articleBody || !desktopToc || !mobileToc) {
    return;
  }


  /* ========================================
     見出し取得
  ======================================== */

  const headings = Array.from(
    articleBody.querySelectorAll("h2, h3")
  );

  if (headings.length === 0) {
    document.querySelector(".article-side-right")?.remove();
    document.querySelector(".article-mobile-toc")?.remove();
    return;
  }


  /* ========================================
     ID生成
  ======================================== */

  headings.forEach((heading, index) => {

    if (!heading.id) {
      heading.id = `article-heading-${index + 1}`;
    }

  });


  /* ========================================
     TOC生成
  ======================================== */

  let sectionNumber = 0;

  const tocItems = headings.map(heading => {

    const isH2 = heading.tagName === "H2";

    if (isH2) {
      sectionNumber++;
    }

    const number = isH2
      ? String(sectionNumber).padStart(2, "0")
      : "↳";

    const link = document.createElement("a");

    link.href = `#${heading.id}`;
    link.className = isH2 ? "toc-h2" : "toc-h3";
    link.dataset.target = heading.id;

    const numberElement = document.createElement("span");
    numberElement.textContent = number;

    const labelElement = document.createElement("span");
    labelElement.textContent = heading.textContent.trim();

    link.append(numberElement, labelElement);

    return link;

  });


  /* ========================================
     PC・スマホ両方に目次を配置
  ======================================== */

  function renderToc(container) {

    container.replaceChildren();

    tocItems.forEach(item => {

      const clone = item.cloneNode(true);

      container.appendChild(clone);

    });

  }

  renderToc(desktopToc);
  renderToc(mobileToc);


  /* ========================================
     目次クリック
  ======================================== */

  document.querySelectorAll(".article-toc").forEach(toc => {

    toc.addEventListener("click", event => {

      const link = event.target.closest("a[data-target]");

      if (!link) return;

      const target = document.getElementById(
        link.dataset.target
      );

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth",
        block: "start"
      });

      history.replaceState(null, "", `#${target.id}`);

      document.querySelectorAll(".article-toc a").forEach(item => {
        item.classList.toggle(
          "is-active",
          item.dataset.target === target.id
        );
      });

      // スマホでは選択後に目次を閉じる
      const mobileTocBox = document.querySelector("#mobile-toc");

      if (mobileTocBox && window.innerWidth <= 760) {
        mobileTocBox.open = false;
      }

    });

  });


  /* ========================================
     現在位置のハイライト
  ======================================== */

  const contentFrame = document.querySelector("#content-scroll");

  const observer = new IntersectionObserver(entries => {

    const visibleEntries = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => {
        return a.boundingClientRect.top - b.boundingClientRect.top;
      });

    if (visibleEntries.length === 0) return;

    const activeId = visibleEntries[0].target.id;

    document.querySelectorAll(".article-toc a").forEach(link => {

      const isActive = link.dataset.target === activeId;

      link.classList.toggle("is-active", isActive);

    });

  }, {
    root: contentFrame,
    rootMargin: "-15% 0px -70% 0px",
    threshold: 0
  });


  headings.forEach(heading => {
    observer.observe(heading);
  });


  /* ========================================
     初期表示時のハイライト
  ======================================== */

  const initialHash = decodeURIComponent(
    window.location.hash.replace("#", "")
  );

  if (initialHash) {

    const initialTarget = document.getElementById(initialHash);

    if (initialTarget && articleBody.contains(initialTarget)) {

      document.querySelectorAll(".article-toc a").forEach(link => {

        link.classList.toggle(
          "is-active",
          link.dataset.target === initialHash
        );

      });

    }

  } else {

    const firstHeading = headings[0];

    document.querySelectorAll(".article-toc a").forEach(link => {

      link.classList.toggle(
        "is-active",
        link.dataset.target === firstHeading.id
      );

    });

  }

});

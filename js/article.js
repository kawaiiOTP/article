
/* ========================================
   ARTICLE TOC
   自動目次生成・スクロール連動
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  const articleBody = document.querySelector("#article-body");
  const contentFrame = document.querySelector("#content-scroll");

  const desktopToc = document.querySelector(".article-toc-desktop");
  const mobileToc = document.querySelector(".article-toc-mobile");
  const mobileTocBox = document.querySelector("#mobile-toc");

  if (!articleBody || !contentFrame || !desktopToc || !mobileToc) {
    return;
  }


  /* 見出し取得 */

  const headings = Array.from(
    articleBody.querySelectorAll("h2, h3")
  );

  if (headings.length === 0) {
    document.querySelector(".article-sidebar")?.remove();
    mobileTocBox?.remove();
    return;
  }


  /* ID自動付与 */

  headings.forEach((heading, index) => {
    if (!heading.id) {
      heading.id = `article-heading-${index + 1}`;
    }
  });


  /* 目次項目生成 */

  let sectionNumber = 0;

  const tocItems = headings.map(heading => {

    const isH2 = heading.tagName === "H2";

    if (isH2) sectionNumber++;

    const number = isH2
      ? String(sectionNumber).padStart(2, "0")
      : "↳";

    const link = document.createElement("a");

    link.href = `#${heading.id}`;
    link.className = isH2 ? "toc-h2" : "toc-h3";
    link.dataset.target = heading.id;

    const numberElement = document.createElement("span");
    numberElement.textContent = number;

    const titleElement = document.createElement("span");
    titleElement.textContent = heading.textContent.trim();

    link.append(numberElement, titleElement);

    return link;
  });


  /* PC・スマホ用目次を生成 */

  function renderToc(container) {

    container.replaceChildren();

    tocItems.forEach(item => {
      container.appendChild(item.cloneNode(true));
    });

  }

  renderToc(desktopToc);
  renderToc(mobileToc);


  /* アクティブ項目更新 */

  function setActiveHeading(id) {

    document.querySelectorAll(".article-toc a").forEach(link => {

      link.classList.toggle(
        "is-active",
        link.dataset.target === id
      );

    });

  }


  /* 目次クリック */

  document.querySelectorAll(".article-toc").forEach(toc => {

    toc.addEventListener("click", event => {

      const link = event.target.closest("a[data-target]");

      if (!link) return;

      const target = document.getElementById(link.dataset.target);

      if (!target || !articleBody.contains(target)) return;

      event.preventDefault();

      const isMobile = window.matchMedia("(max-width: 850px)").matches;

      if (isMobile) {

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      } else {

        const frameRect = contentFrame.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        const scrollTop =
          contentFrame.scrollTop +
          targetRect.top -
          frameRect.top - 24;

        contentFrame.scrollTo({
          top: scrollTop,
          behavior: "smooth"
        });

      }

      history.replaceState(null, "", `#${target.id}`);

      setActiveHeading(target.id);

      if (isMobile && mobileTocBox) {
        mobileTocBox.open = false;
      }

    });

  });


  /* スクロール連動 */

  let observer;

  function createObserver() {

    if (observer) observer.disconnect();

    const isMobile = window.matchMedia("(max-width: 850px)").matches;

    observer = new IntersectionObserver(entries => {

      const visibleEntries = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => {
          return a.boundingClientRect.top - b.boundingClientRect.top;
        });

      if (visibleEntries.length > 0) {
        setActiveHeading(visibleEntries[0].target.id);
      }

    }, {

      root: isMobile ? null : contentFrame,
      rootMargin: "-15% 0px -70% 0px",
      threshold: 0

    });

    headings.forEach(heading => observer.observe(heading));

  }

  createObserver();


  /* 画面幅が変わった場合に監視領域を更新 */

  let previousMobile = window.matchMedia("(max-width: 850px)").matches;

  window.addEventListener("resize", () => {

    const currentMobile = window.matchMedia("(max-width: 850px)").matches;

    if (currentMobile !== previousMobile) {
      previousMobile = currentMobile;
      createObserver();
    }

  });


  /* 初期表示 */

  const initialHash = decodeURIComponent(
    window.location.hash.replace(/^#/, "")
  );

  const initialTarget = initialHash
    ? document.getElementById(initialHash)
    : null;

  if (initialTarget && articleBody.contains(initialTarget)) {
    setActiveHeading(initialTarget.id);
  } else {
    setActiveHeading(headings[0].id);
  }

});

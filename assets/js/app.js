(() => {
  const data = window.TRAVEL_DATA?.destinations || {};
  const image = document.getElementById("destination-image");
  const name = document.getElementById("destination-name");
  const region = document.getElementById("destination-region");
  const description = document.getElementById("destination-description");
  const number = document.getElementById("destination-number");
  const formStatus = document.getElementById("form-status");

  function selectDestination(key) {
    const item = data[key];
    if (!item) return;
    document.querySelectorAll("[data-place]").forEach(el => {
      el.classList.toggle("is-active", el.dataset.place === key);
    });
    if (image) {
      image.style.opacity = "0.25";
      window.setTimeout(() => {
        image.src = item.image;
        image.alt = "Пейзаж направления " + item.name;
        image.onload = () => { image.style.opacity = "1"; };
      }, 120);
    }
    if (name) name.textContent = item.name;
    if (region) region.textContent = item.region;
    if (description) description.textContent = item.description;
    if (number) number.textContent = item.number;
    const select = document.querySelector('select[name="destination"]');
    if (select) {
      const option = [...select.options].find(o => o.textContent === item.name);
      if (option) select.value = option.value || option.textContent;
    }
  }

  document.querySelectorAll("[data-place]").forEach(el => {
    el.addEventListener("click", () => selectDestination(el.dataset.place));
    el.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectDestination(el.dataset.place); } });
  });
  document.querySelector("[data-select-destination]")?.addEventListener("click", () => {
    document.getElementById("selection")?.scrollIntoView({behavior:"smooth"});
  });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  menuButton?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }));

  document.getElementById("year").textContent = new Date().getFullYear();

  // Form intentionally stays in demo mode until the owner's real contact/API endpoint is configured.
  document.getElementById("request-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const message = [
      "Заявка с сайта Алёны Зяблицкой",
      "Имя: " + values.name,
      "Контакт: " + values.contact,
      "Направление: " + (values.destination || "не указано"),
      "Даты: " + (values.dates || "не указаны"),
      "Комментарий: " + (values.comment || "нет")
    ].join("\n");
    if (formStatus) formStatus.textContent = "Макет формы работает. Перед публикацией подключим реальный канал получения заявок — сейчас данные никуда не отправляются.";
    console.info("Demo form payload (not sent):", message);
  });
})();
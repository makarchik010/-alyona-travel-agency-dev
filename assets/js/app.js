(() => {
  const data = window.TRAVEL_DATA?.destinations || {};
  const image = document.getElementById("destination-image");
  const name = document.getElementById("destination-name");
  const region = document.getElementById("destination-region");
  const description = document.getElementById("destination-description");
  const number = document.getElementById("destination-number");
  const formStatus = document.getElementById("form-status");

  // ALYONA TRAVEL API: intentionally disabled. Add the dedicated Alyona Travel deployment URL here only after it is confirmed.
  const API_URL = "https://script.google.com/macros/s/AKfycbyUSOabB9cRnVxjdRiMkwZ59CHaOFeJoRvLJRRwoEcJtYLINZtwbtE_6517mq0spJA_rA/exec";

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
    el.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectDestination(el.dataset.place);
      }
    });
  });

  document.querySelector("[data-select-destination]")?.addEventListener("click", () => {
    document.getElementById("selection")?.scrollIntoView({ behavior: "smooth" });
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

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById("request-form");

  form?.addEventListener("submit", async event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton?.innerHTML;
    const values = Object.fromEntries(new FormData(form).entries());

    // Honeypot: silently ignore automated submissions.
    if (values.website) {
      form.reset();
      if (formStatus) formStatus.textContent = "Спасибо! Ваш запрос отправлен.";
      return;
    }

    const payload = {
      name: String(values.name || "").trim(),
      contact: String(values.contact || "").trim(),
      destination: String(values.destination || "").trim(),
      dates: String(values.dates || "").trim(),
      budget: String(values.budget || "").trim(),
      comment: String(values.comment || "").trim(),
      source: "Основной сайт Алёны Зяблицкой",
      website: ""
    };

    if (formStatus) {
      formStatus.textContent = "Отправляем заявку…";
      formStatus.setAttribute("aria-busy", "true");
    }
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-disabled", "true");
      submitButton.textContent = "Отправляем…";
    }

    try {
      if (!API_URL) {
        throw new Error("Интеграция заявок временно отключена: ожидается правильный адрес API.");
      }

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload),
        redirect: "follow"
      });

      if (!response.ok) {
        throw new Error("Сервер вернул HTTP " + response.status);
      }

      const result = await response.json();

      if (!result || result.success !== true) {
        throw new Error(result?.data?.message || "Не удалось отправить заявку.");
      }

      form.reset();
      if (formStatus) {
        formStatus.textContent = "Спасибо! Заявка отправлена. Алёна свяжется с вами по указанному контакту.";
      }

    } catch (error) {
      console.error("Alyona Travel form error:", error);
      if (formStatus) {
        formStatus.textContent = "Не удалось подтвердить отправку. Попробуйте ещё раз позже или свяжитесь с Алёной другим способом.";
      }
    } finally {
      if (formStatus) formStatus.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-disabled");
        submitButton.innerHTML = originalButtonText;
      }
    }
  });
})();

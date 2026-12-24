/**
 * Keeps every pasted line accounted for.
 *
 * Review page: counts the ticked boxes into the save button, names every line
 * that will be left out, and keeps ticked lines that match no product in this
 * browser. Checklist and plan pages: shows those kept lines.
 *
 * The kept text goes to localStorage only. It is never sent anywhere: its
 * inputs have no name attribute, and this file makes no network request.
 */
(function listExtras() {
  "use strict";

  var STORAGE_KEY = "plan-device-items-v1";
  var CHECKLIST_KEY = "plan-checklist-state-v1";
  var MAX_ITEMS = 200;
  var MAX_LENGTH = 200;

  function read() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved)
        ? saved.filter(function valid(entry) {
            return entry && typeof entry.text === "string" && typeof entry.child === "string";
          })
        : [];
    } catch {
      return [];
    }
  }
  function write(entries) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ITEMS)));
      return true;
    } catch {
      return false;
    }
  }
  function all(root, selector) {
    return Array.prototype.slice.call(root.querySelectorAll(selector));
  }

  /* Review page */
  var summary = document.querySelector("[data-review-summary]");
  var reviewForm = summary ? summary.closest("form") : null;

  function setUpReview() {
    var submit = document.getElementById("confirm-submit");
    var submitLabel = submit.querySelector("span");
    var title = summary.querySelector("[data-left-out-title]");
    var list = summary.querySelector("[data-left-out-list]");

    function includes() {
      return all(reviewForm, "[data-review-line] input[type=checkbox]");
    }
    function extras() {
      return all(reviewForm, "[data-extra-line]");
    }
    function lineText(box) {
      var line = box.closest("[data-review-line]");
      return line ? line.getAttribute("data-review-line") : box.getAttribute("data-extra-line");
    }
    function refresh() {
      var boxes = includes().concat(extras());
      var leftOut = boxes.filter(function unticked(box) {
        return !box.checked;
      });
      var count = boxes.length - leftOut.length;
      submitLabel.textContent =
        count === 0
          ? summary.getAttribute("data-none")
          : count === 1
            ? summary.getAttribute("data-one")
            : summary.getAttribute("data-many").replace("{count}", String(count));
      submit.disabled = count === 0;
      title.textContent = summary.getAttribute(leftOut.length > 0 ? "data-left-out" : "data-all");
      list.textContent = "";
      leftOut.forEach(function name(box) {
        var row = document.createElement("li");
        row.textContent = lineText(box);
        list.appendChild(row);
      });
      summary.hidden = false;
    }

    reviewForm.addEventListener("change", refresh);
    /* Back button: browsers restore ticks after scripts run. */
    window.addEventListener("pageshow", refresh);
    refresh();

    reviewForm.addEventListener("submit", function keepExtras(event) {
      var picked = extras().filter(function ticked(box) {
        return box.checked;
      });
      if (picked.length > 0) {
        var child = document.getElementById("confirm-member").value;
        var entries = read();
        picked.forEach(function keep(box) {
          var text = box.getAttribute("data-extra-line").slice(0, MAX_LENGTH);
          var known = entries.some(function same(entry) {
            return entry.child === child && entry.text === text;
          });
          if (!known) entries.push({ child: child, text: text, done: false });
        });
        write(entries);
      }
      var planItems = includes().some(function ticked(box) {
        return box.checked;
      });
      if (!planItems) {
        /* Nothing for the server to save: go straight to the checklist. */
        event.preventDefault();
        window.location.assign("/plan/checklist");
      }
    });
  }
  if (reviewForm) setUpReview();

  /* Checklist page */
  var block = document.querySelector("[data-device-items]");

  /* The crossed-off count covers both lists. app.js counts the saved items
     only, so this runs after it (its own handlers fire first). */
  function countCrossedOff() {
    var progress = document.getElementById("checklist-progress");
    if (!progress) return;
    var selector = "[data-checklist] input[data-check-item], [data-device-items-list] input";
    var boxes = all(document, selector);
    progress.textContent = progress
      .getAttribute("data-template")
      .replace("{done}", String(boxes.filter(function on(box) { return box.checked; }).length))
      .replace("{total}", String(boxes.length));
  }
  function drawChecklist() {
    var entries = read();
    var list = block.querySelector("[data-device-items-list]");
    list.textContent = "";
    block.hidden = entries.length === 0;
    entries.forEach(function draw(entry, index) {
      var item = document.createElement("li");
      var row = document.createElement("div");
      row.className = entry.done ? "check-row checked" : "check-row";
      var box = document.createElement("input");
      box.type = "checkbox";
      box.className = "checkbox";
      box.id = "device-item-" + index;
      box.checked = entry.done === true;
      box.addEventListener("change", function onCheck() {
        entry.done = box.checked;
        row.classList.toggle("checked", box.checked);
        write(entries);
      });
      var label = document.createElement("label");
      label.htmlFor = box.id;
      var name = document.createElement("span");
      name.className = "row-name";
      name.textContent = entry.text;
      label.appendChild(name);
      var side = document.createElement("div");
      side.className = "row-badges";
      if (entry.child) {
        var child = document.createElement("span");
        child.className = "text-data-s muted";
        child.textContent = block.getAttribute("data-child-label").replace("{n}", entry.child);
        side.appendChild(child);
      }
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button button-secondary";
      remove.textContent = block.getAttribute("data-remove-label");
      remove.setAttribute("aria-label", remove.textContent + ": " + entry.text);
      remove.addEventListener("click", function onRemove() {
        entries.splice(entries.indexOf(entry), 1);
        write(entries);
        drawChecklist();
        var next = block.querySelector("button") || document.getElementById("main");
        if (next) next.focus();
      });
      side.appendChild(remove);
      row.appendChild(box);
      row.appendChild(label);
      row.appendChild(side);
      item.appendChild(row);
      list.appendChild(item);
    });
    countCrossedOff();
  }
  if (block) {
    drawChecklist();
    document.addEventListener("change", countCrossedOff);
  }

  /* Plan page */
  var pointer = document.querySelector("[data-device-items-pointer]");
  if (pointer) {
    var kept = read().length;
    pointer.querySelector("[data-device-items-count]").textContent =
      kept === 1
        ? pointer.getAttribute("data-one")
        : pointer.getAttribute("data-many").replace("{count}", String(kept));
    pointer.hidden = kept === 0;
  }

  /* "Delete all of this session's data" clears this browser's copy too. */
  var deleteForm = document.querySelector('form[action="/account/delete"]');
  if (deleteForm) {
    deleteForm.addEventListener("submit", function clearDevice() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(CHECKLIST_KEY);
      } catch {
        /* Storage unavailable means nothing was kept. */
      }
    });
  }
})();

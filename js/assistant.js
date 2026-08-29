/* The buyer's assistant: a small chat loop over POST /api/assistant. */
(function (LIFEO) {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var h = LIFEO.h;
    var log = document.querySelector("[data-chat-log]");
    var form = document.querySelector("[data-chat-form]");
    var input = document.querySelector("[data-chat-input]");
    var send = document.querySelector("[data-chat-send]");
    if (!log || !form) return;

    var history = [];

    function addUserTurn(message) {
      log.appendChild(h("div", { class: "chat-msg", "data-role": "user" }, [
        h("p", { text: message })
      ]));
      log.scrollTop = log.scrollHeight;
    }

    function addThinking() {
      var node = h("div", { class: "chat-msg", "data-role": "assistant", "data-pending": "true" }, [
        h("p", { class: "muted", text: "Reasoning over the catalogue…" })
      ]);
      log.appendChild(node);
      log.scrollTop = log.scrollHeight;
      return node;
    }

    function scoreLabel(score) {
      return (typeof score === "number" && isFinite(score)) ? Math.round(score) + " / 100" : "—";
    }

    function evalCard(ev) {
      var wrap = h("article", { class: "card eval-card" });
      wrap.appendChild(h("div", { class: "eval-rank" }, [
        h("span", { class: "eyebrow", text: "Rank " + ev.rank }),
        h("span", { class: "eval-score", text: scoreLabel(ev.score) })
      ]));

      var strap = LIFEO.defaultStrap(ev.watch);
      var svg = LIFEO.renderWatch(ev.watch.dial, {
        size: 140, strapHex: strap ? strap.color_hex : null,
        label: ev.watch.name + ", " + ev.watch.ref
      });
      wrap.appendChild(h("div", { class: "card-dial" }, [svg]));
      wrap.appendChild(h("a", { class: "card-link lockup", href: "watch.html?id=" + ev.watch.id }, [
        h("span", { class: "lockup-name", text: ev.watch.name }),
        h("span", { class: "lockup-ref", text: ev.watch.ref })
      ]));
      wrap.appendChild(h("div", { class: "card-foot" }, [
        h("span", { class: "eyebrow", text: ev.watch.collection.name }),
        h("span", { class: "price", text: LIFEO.money(ev.watch.price_cents) })
      ]));
      wrap.appendChild(h("p", { class: "eval-reasoning", text: ev.matching_reasoning }));

      LIFEO.clock.register(svg, { label: ev.watch.name + ", " + ev.watch.ref });
      return wrap;
    }

    function addAssistantTurn(data) {
      var node = h("div", { class: "chat-msg", "data-role": "assistant" });
      node.appendChild(h("p", { class: "chat-needs", text: data.buyer_needs }));

      if (!data.item_evaluations || !data.item_evaluations.length) {
        node.appendChild(h("p", { class: "muted", text:
          "Nothing in the catalogue is a confident fit for that yet — try loosening a constraint." }));
      } else {
        var grid = h("div", { class: "grid g-3 eval-grid" },
          data.item_evaluations.map(evalCard));
        node.appendChild(grid);
      }
      log.appendChild(node);
      log.scrollTop = log.scrollHeight;
    }

    function addErrorTurn(message) {
      log.appendChild(h("div", { class: "chat-msg", "data-role": "assistant" }, [
        LIFEO.errorState(message)
      ]));
      log.scrollTop = log.scrollHeight;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var message = input.value.trim();
      if (!message) return;

      addUserTurn(message);
      history.push({ role: "user", content: message });
      input.value = "";
      input.disabled = true;
      send.disabled = true;

      var pending = addThinking();

      LIFEO.api.assistant(message, history).then(function (data) {
        pending.remove();
        addAssistantTurn(data);
        history.push({
          role: "assistant",
          content: JSON.stringify({
            buyer_needs: data.buyer_needs,
            item_evaluations: (data.item_evaluations || []).map(function (ev) {
              return {
                item_id: ev.item_id, matching_reasoning: ev.matching_reasoning,
                score: ev.score, rank: ev.rank
              };
            })
          })
        });
      }).catch(function (err) {
        pending.remove();
        addErrorTurn(err.message);
      }).then(function () {
        input.disabled = false;
        send.disabled = false;
        input.focus();
      });
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
    });
  });
})(window.LIFEO = window.LIFEO || {});

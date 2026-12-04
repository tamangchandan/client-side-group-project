/* Page behavior is delegated through jQuery; storage.js must load first. */
$(function () {
  'use strict';
  const store = window.EarthKindStore;
  const inHtmlFolder = /(?:^|\/)html\//i.test(location.pathname);
  const page = (name) => `${inHtmlFolder ? '' : 'html/'}${name}.html`;
  const homePage = inHtmlFolder ? '../index.html' : 'index.html';
  const money = (n) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(Number(n) || 0);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // Keep generated HTML templates readable beside the page code.
  const html = (strings, ...values) => String.raw({ raw: strings }, ...values);
  const data = () => store.read(),
    campaigns = () => data().campaigns;
  function renderAccountNavigation() {
    let u = store.current(),
      role = u?.role;
    $('.auth-links').html(
      u
        ? html`
            <a href="${page(role === 'admin' ? 'admin' : 'dashboard')}">${role === 'admin' ? 'Admin panel' : 'My dashboard'}</a>
            <button class="link-button" data-logout>Log out</button>
          `
        : html`
            <a href="${page('login')}">Log in</a>
          `
    );
  }
  // Shared navigation and account controls.
  renderAccountNavigation();
  $('.menu-toggle').on('click', function () {
    let $b = $(this),
      open = $b.attr('aria-expanded') === 'true';
    $b.attr('aria-expanded', String(!open));
    $('.main-nav').toggleClass('open', !open);
  });
  $(document).on('click', '[data-close-dialog]', function () {
    this.closest('dialog')?.close();
  });
  $(document).on('click', '[data-logout]', function () {
    $('#logout-dialog')[0]?.showModal();
  });
  $(document).on('click', '[data-cancel-logout]', function () {
    $('#logout-dialog')[0]?.close();
  });
  $(document).on('click', '[data-confirm-logout]', function () {
    store.logout();
    location.href = homePage;
  });
  function progressWidth(percent) {
    return Math.max(0, Math.min(100, Math.round(percent / 10) * 10));
  }
  function renderCampaignCards(list) {
    return list
      .map(
        (c) => html`
          <article class="cause-card" data-cause="${esc(c.id)}">
            <div class="cause-icon" aria-hidden="true">${esc(c.icon)}</div>
            <p class="eyebrow">${esc(c.category)} · ${esc(c.location)}</p>
            <h3>${esc(c.name)}</h3>
            <p>${esc(c.summary)}</p>
            <div
              class="progress-track"
              role="progressbar"
              aria-label="${esc(c.name)} fundraising progress"
              aria-valuenow="${Math.round((c.raised / c.target) * 100)}"
              aria-valuemin="0"
              aria-valuemax="100">
              <span class="progress-fill is-filled" style="--target-width: ${progressWidth((c.raised / c.target) * 100)}%"></span>
            </div>
            <p class="progress-label">
              <strong>${money(c.raised)}</strong>
              raised of ${money(c.target)}
            </p>
            <a class="text-link" href="${page('donate')}?cause=${encodeURIComponent(c.id)}">
              Support this cause
              <span aria-hidden="true">↗</span>
            </a>
          </article>
        `
      )
      .join('');
  }
  $('[data-featured]').html(renderCampaignCards(campaigns().slice(0, 3)));
  $('[data-count]').each(function () {
    let el = this,
      target = Number(el.dataset.count) || 0,
      prefix = el.dataset.prefix || '',
      suffix = el.dataset.suffix ?? el.textContent.replace(/[\d,]/g, '');
    $({ value: 0 }).animate(
      { value: target },
      {
        duration: 1150,
        easing: 'swing',
        step() {
          let n = Number.isInteger(target) ? Math.round(this.value).toLocaleString() : this.value.toFixed(1);
          el.textContent = prefix + n + suffix;
        },
        complete() {
          el.textContent = prefix + target.toLocaleString() + suffix;
        },
      }
    );
  });
});
 // Campaign search and progressive impact details.
  if ($('#cause-list').length) {
    const renderCampaignResults = () => {
      let q = $('#cause-search').val()?.toLowerCase() || '',
        cat = $('#cause-filter').val() || 'all';
      let a = campaigns().filter(
        (c) => (cat === 'all' || c.category === cat) && `${c.name} ${c.summary} ${c.location}`.toLowerCase().includes(q)
      );
      $('#cause-list').html(
        a
          .map(
            (c) => html`
              <article class="cause-card reveal-card" data-cause="${esc(c.id)}">
                <div class="cause-icon" aria-hidden="true">${esc(c.icon)}</div>
                <p class="eyebrow">${esc(c.category)} · ${esc(c.location)}</p>
                <h3>${esc(c.name)}</h3>
                <p>${esc(c.summary)}</p>
                <div class="progress-track">
                  <span
                    class="progress-fill is-filled"
                    style="--target-width: ${progressWidth((c.raised / c.target) * 100)}%"></span>
                </div>
                <p class="progress-label">
                  <strong>${money(c.raised)}</strong>
                  raised of ${money(c.target)}
                </p>
                <button
                  class="button button-outline reveal-toggle"
                  aria-expanded="false"
                  aria-controls="impact-${esc(c.id)}"
                  data-step="0">
                  Explore impact
                </button>
                <div class="reveal-content" id="impact-${esc(c.id)}" hidden>
                  <section class="milestone-detail">
                    <h4>Milestones</h4>
                    <ul>
                      ${c.milestones
                        .map(
                          (x) => html`
                            <li>${esc(x)}</li>
                          `
                        )
                        .join('')}
                    </ul>
                  </section>
                  <section class="allocation-detail" hidden>
                    <h4>Where support goes</h4>
                    ${c.allocation
                      .map(
                        ([n, p]) => html`
                          <div class="allocation">
                            <span>${esc(n)}</span>
                            <strong>${p}%</strong>
                            <div class="progress-track">
                              <span class="progress-fill" style="--target-width: ${progressWidth(p)}%"></span>
                            </div>
                          </div>
                        `
                      )
                      .join('')}
                    <a class="button button-primary" href="${page('donate')}?cause=${encodeURIComponent(c.id)}">
                      Donate to ${esc(c.name)}
                    </a>
                  </section>
                </div>
              </article>
            `
          )
          .join('') || '<p class="empty-state">No campaigns match your search.</p>'
      );
    };
    renderCampaignResults();
    $('#cause-search,#cause-filter').on('input change', renderCampaignResults);
    $(document).on('click', '.reveal-toggle', function () {
      let $b = $(this),
        $panel = $b.next('.reveal-content'),
        $allocation = $panel.find('.allocation-detail'),
        step = Number($b.attr('data-step') || 0);
      if (step === 0) {
        $panel.removeAttr('hidden').hide().slideDown(350);
        $b.attr({ 'aria-expanded': 'true', 'data-step': '1' }).text('Show funding breakdown');
      } else if (step === 1) {
        $allocation.removeAttr('hidden').hide().slideDown(350);
        $allocation.find('.progress-fill').addClass('is-filled');
        $b.attr('data-step', '2').text('Hide impact details');
      } else {
        $panel.stop(true, true).slideUp(350, () => {
          $panel.attr('hidden', '');
          $allocation.attr('hidden', '');
          $allocation.find('.progress-fill').removeClass('is-filled');
        });
        $b.attr({ 'aria-expanded': 'false', 'data-step': '0' }).text('Explore impact');
      }
    });
  }
  
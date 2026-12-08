/* Page behavior is delegated through jQuery; storage.js must load first. */
$(function () {
  'use strict';
  const store = window.EarthKindStore;
  const inHtmlFolder = /(?:^|\/)html\//i.test(location.pathname);
  const page = (name) => `${inHtmlFolder ? '' : 'html/'}${name}.html`;
  const homePage = inHtmlFolder ? '../index.html' : 'index.html';
  const money = (n) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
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
  // Project coordinates use the same equirectangular projection as the offline map.
  const projects = [
    {
      location: 'Portugal · Lisbon',
      title: 'Ocean cleanup',
      campaignId: 'seas',
      longitude: -9.1393,
      latitude: 38.7223,
    },
    {
      location: 'Kenya · Nairobi',
      title: 'Community water points',
      campaignId: 'water',
      longitude: 36.8219,
      latitude: -1.2921,
    },
    {
      location: 'Brazil · Manaus',
      title: 'Wildlife corridor',
      campaignId: 'wildlife',
      longitude: -60.0217,
      latitude: -3.119,
    },
    {
      location: 'Nepal · Kathmandu',
      title: 'Native forest restoration',
      campaignId: 'trees',
      longitude: 85.324,
      latitude: 27.7172,
    },
  ];

  if ($('#map-pins').length) {
    const $map = $('#map-pins');
    $map.find('.map-pin').remove();

    projects.forEach((project, index) => {
      const left = ((project.longitude + 180) / 360) * 100;
      const top = ((90 - project.latitude) / 180) * 100;
      const $pin = $('<button>', {
        type: 'button',
        class: 'map-pin',
        'aria-label': 'Show ' + project.title + ' project at ' + project.location,
        'data-project': index,
        text: index + 1,
      });

      $pin.toggleClass('active', index === 0);
      $pin.css({ left: left + '%', top: top + '%' });
      $map.append($pin);
    });

    function showProjectDetails(index) {
      const project = projects[index];
      const campaign = campaigns().find((item) => item.id === project.campaignId);
      const $detail = $('#project-detail');

      $detail.stop(true, true).fadeOut(100, function () {
        $(this)
          .empty()
          .append(
            $('<p>', { class: 'eyebrow' }).text(project.location),
            $('<h3>').text(project.title),
            $('<p>').text(campaign?.summary || 'Community-led work for a healthier planet.'),
            $('<a>', {
              class: 'text-link',
              href: page('causes'),
              text: 'Explore the campaign ↗',
            })
          )
          .fadeIn(240);
      });

      $map.find('.map-pin').removeClass('active').eq(index).addClass('active');
    }

    showProjectDetails(0);
    $(document).on('click', '.map-pin', function () {
      showProjectDetails(Number($(this).data('project')));
    });
  }
  // Contribution form, validation, card preview, and receipt.
  if ($('#donation-form').length) {
    let params = new URLSearchParams(location.search),
      chosen = params.get('cause');
    if (chosen && campaigns().some((c) => c.id === chosen)) $('#foundation').val(chosen);
    let member = store.current();
    if (member) {
      $('#supporter').val(member.name);
      $('#email').val(member.email);
    }
    const fields = ['foundation', 'amount', 'supporter', 'email', 'message', 'cardholder', 'cardnumber', 'expiry', 'cvv'];
    function readDonationField(id) {
      return id === 'amount'
        ? Number($('#amount').val())
        : $('#' + id)
            .val()
            ?.trim() || '';
    }
    function validateDonationField(id) {
      let v = readDonationField(id),
        msg = '';
      if (!v && id !== 'message') msg = 'Please complete this field.';
      else if (id === 'amount' && (!Number.isFinite(v) || v <= 0)) msg = 'Enter an amount greater than zero.';
      else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter a valid email address.';
      else if (id === 'cardnumber' && v.replace(/\D/g, '').length !== 16) msg = 'Enter all 16 card digits.';
      else if (id === 'expiry' && !isExpiryValid(v)) msg = 'Enter a valid future expiry in MM/YY format.';
      else if (id === 'cvv' && !/^\d{3,4}$/.test(v)) msg = 'Enter a 3 or 4 digit security code.';
      let $e = $('#' + id + '-error');
      $e.text(msg);
      $('#' + id).attr('aria-invalid', String(!!msg));
      return !msg;
    }
    function isExpiryValid(v) {
      let m = v.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!m) return false;
      let lastDay = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
      return lastDay > new Date();
    }
    fields.forEach((id) => $('#' + id).on('blur change', () => validateDonationField(id)));
    $('.quick-amount').on('click', function () {
      $('#amount').val($(this).data('amount')).trigger('input');
      $('.quick-amount').attr('aria-pressed', 'false');
      $(this).attr('aria-pressed', 'true');
    });
    $('#cardnumber').on('input', function () {
      let n = this.value.replace(/\D/g, '').slice(0, 16);
      this.value = n.replace(/(.{4})/g, '$1 ').trim();
      $('#preview-number').text(n ? this.value : '•••• •••• •••• ••••');
    });
    $('#cardholder').on('input', function () {
      $('#preview-name').text(this.value || 'YOUR NAME');
    });
    $('#expiry').on('input', function () {
      let n = this.value.replace(/\D/g, '').slice(0, 4);
      this.value = n.length > 2 ? n.slice(0, 2) + '/' + n.slice(2) : n;
    });
    $('#donation-form').on('submit', function (e) {
      e.preventDefault();
      let ok = fields.map(validateDonationField).every(Boolean);
      if (!ok) {
        $('#form-status').text('Please fix the highlighted fields and try again.');
        $('#donation-form [aria-invalid="true"]').first().trigger('focus');
        return;
      }
      let d = data(),
        c = d.campaigns.find((x) => x.id === $('#foundation').val()),
        gift = {
          id: 'gift-' + Date.now(),
          userId: member?.id,
          name: readDonationField('supporter'),
          email: readDonationField('email'),
          message: readDonationField('message'),
          campaignId: c.id,
          amount: readDonationField('amount'),
          date: new Date().toISOString().slice(0, 10),
        };
      d.donations.unshift(gift);
      c.raised += gift.amount;
      store.save(d);
      $('#form-status').text(`Thank you for supporting ${c.name}.`);
      $('#supporter-wall')
        .prepend(html`
          <article class="donor-entry new-entry">
            <span class="donor-avatar" aria-hidden="true">${esc(gift.name.slice(0, 1).toUpperCase())}</span>
            <div>
              <strong>${esc(gift.name)}</strong>
              <small>supported ${esc(c.name)}</small>
            </div>
            <strong>${money(gift.amount)}</strong>
          </article>
        `)
        .children()
        .first()
        .hide()
        .slideDown();
      $('#receipt-content').html(html`
        <p>Receipt ${esc(gift.id)}</p>
        <p>
          Supporter:
          <strong>${esc(gift.name)}</strong>
        </p>
        <p>
          Campaign:
          <strong>${esc(c.name)}</strong>
        </p>
        <p>
          Contribution:
          <strong>${money(gift.amount)}</strong>
        </p>
        <p>Date: ${esc(gift.date)}</p>
      `);
      $('#receipt-dialog')[0].showModal();
      this.reset();
      $('#preview-name').text('YOUR NAME');
      $('#preview-number').text('•••• •••• •••• ••••');
      $('.quick-amount').attr('aria-pressed', 'false');
    });
    $('#supporter-wall').html(
      data()
        .donations.slice(0, 8)
        .map((g) => {
          let c = campaigns().find((x) => x.id === g.campaignId);
          return html`
            <article class="donor-entry">
              <span class="donor-avatar" aria-hidden="true">${esc(g.name[0]?.toUpperCase() || 'S')}</span>
              <div>
                <strong>${esc(g.name)}</strong>
                <small>supported ${esc(c?.name || 'a campaign')}</small>
              </div>
              <strong>${money(g.amount)}</strong>
            </article>
          `;
        })
        .join('')
    );
  }
  // Member sign-in and registration.
  if ($('#login-form').length) {
    $('.fill-account').on('click', function () {
      $('#login-email').val($(this).data('email'));
      $('#login-password').val($(this).data('password'));
    });
    $('#login-form').on('submit', function (e) {
      e.preventDefault();
      let d = data(),
        u = d.users.find(
          (x) =>
            x.email.toLowerCase() === $('#login-email').val().trim().toLowerCase() && x.password === $('#login-password').val()
        );
      if (!u) {
        $('#login-status').text('Email or password is incorrect.');
        return;
      }
      store.login(u);
      location.href = page(u.role === 'admin' ? 'admin' : 'dashboard');
    });
  }
  $('#register-form').on('submit', function (e) {
    e.preventDefault();
    let d = data(),
      name = $('#register-name').val().trim(),
      email = $('#register-email').val().trim().toLowerCase(),
      password = $('#register-password').val();
    if (d.users.some((u) => u.email.toLowerCase() === email)) {
      $('#register-status').text('An account already exists with this email.');
      return;
    }
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      $('#register-status').text('Enter a name, valid email, and password of at least six characters.');
      return;
    }
    let u = { id: 'user-' + Date.now(), name, email, password, role: 'user' };
    d.users.push(u);
    store.save(d);
    store.login(u);
    location.href = page('dashboard');
  });
  function requireRole(role) {
    let u = store.current();
    if (!u) {
      location.href = page('login');
      return null;
    }
    if (role === 'admin' && u.role !== 'admin') {
      location.href = page('dashboard');
      return null;
    }
    return u;
  }
  // Member contribution history.
  if ($('#dashboard-root').length) {
    let u = requireRole('user');
    if (u) {
      let gifts = data().donations.filter(
          (g) =>
            g.userId === u.id ||
            (!g.userId &&
              String(g.email || '')
                .trim()
                .toLowerCase() === u.email.toLowerCase())
        ),
        total = gifts.reduce((a, g) => a + g.amount, 0),
        ids = new Set(gifts.map((g) => g.campaignId));
      $('#welcome-name').text(u.name);
      $('#dashboard-stats').html(html`
        <article class="stat-card">
          <span>Total donated</span>
          <strong>${money(total)}</strong>
        </article>
        <article class="stat-card">
          <span>Causes supported</span>
          <strong>${ids.size}</strong>
        </article>
        <article class="stat-card">
          <span>Gifts made</span>
          <strong>${gifts.length}</strong>
        </article>
      `);
      $('#user-donations').html(
        gifts
          .map(
            (g) => html`
              <tr>
                <td>${esc(g.date)}</td>
                <td>${esc(campaigns().find((c) => c.id === g.campaignId)?.name || 'Campaign')}</td>
                <td>${money(g.amount)}</td>
              </tr>
            `
          )
          .join('') || '<tr><td colspan="3">Your donation history will appear here.</td></tr>'
      );
    }
  }
  // Campaign manager tools.
  if ($('#admin-root').length) {
    let u = requireRole('admin');
    if (u) {
      function refresh() {
        let d = data();
        $('#campaign-table').html(
          d.campaigns
            .map(
              (c) => html`
                <tr>
                  <td>${esc(c.name)}</td>
                  <td>${esc(c.category)}</td>
                  <td>${money(c.raised)}</td>
                  <td>
                    <button class="button button-small" data-edit="${esc(c.id)}">Edit</button>
                    <button class="button button-small button-danger" data-delete="${esc(c.id)}">Delete</button>
                  </td>
                </tr>
              `
            )
            .join('')
        );
        $('#ledger-table').html(
          d.donations
            .map(
              (g) => html`
                <tr>
                  <td>${esc(g.date)}</td>
                  <td>${esc(g.name)}</td>
                  <td>${esc(d.campaigns.find((c) => c.id === g.campaignId)?.name || 'Removed campaign')}</td>
                  <td>${money(g.amount)}</td>
                </tr>
              `
            )
            .join('')
        );
      }
      refresh();
      $('#campaign-form').on('submit', function (e) {
        e.preventDefault();
        let d = data(),
          id = $('#campaign-id').val() || 'campaign-' + Date.now(),
          c = {
            id,
            name: $('#campaign-name').val().trim(),
            category: $('#campaign-category').val().trim(),
            location: $('#campaign-location').val().trim(),
            summary: $('#campaign-summary').val().trim(),
            target: Number($('#campaign-target').val()),
            raised: 0,
            icon: '💚',
            milestones: ['Community-led delivery', 'Progress shared with supporters', 'Long-term local impact'],
            allocation: [
              ['Program delivery', 70],
              ['Local partners', 20],
              ['Operations', 10],
            ],
          };
        let i = d.campaigns.findIndex((x) => x.id === id);
        if (i >= 0) c.raised = d.campaigns[i].raised;
        i >= 0 ? d.campaigns.splice(i, 1, c) : d.campaigns.push(c);
        store.save(d);
        this.reset();
        $('#campaign-id').val('');
        $('#admin-status').text('Campaign saved.');
        refresh();
      });
      $(document).on('click', '[data-delete]', function () {
        if (!confirm('Delete this campaign?')) return;
        let d = data();
        d.campaigns = d.campaigns.filter((c) => c.id !== $(this).data('delete'));
        store.save(d);
        refresh();
      });
      $(document).on('click', '[data-edit]', function () {
        let c = campaigns().find((x) => x.id === $(this).data('edit'));
        if (!c) return;
        $('#campaign-id').val(c.id);
        $('#campaign-name').val(c.name);
        $('#campaign-category').val(c.category);
        $('#campaign-location').val(c.location);
        $('#campaign-summary').val(c.summary);
        $('#campaign-target').val(c.target);
        $('#campaign-name').trigger('focus');
      });
    }
  }
  $('[data-year]').text(new Date().getFullYear());
});

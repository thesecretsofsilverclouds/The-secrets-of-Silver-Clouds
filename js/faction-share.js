(() => {
  'use strict';

  const domain = 'thesecretsofsilverclouds.com';
  const title = 'The Secrets of Silver Clouds';
  const question = 'Would we be on the same side?';

  function loadArt(path) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, location.href);
      if (url.origin !== location.origin) return reject(new Error('Local artwork only'));
      const image = new Image();
      const timer = setTimeout(() => reject(new Error('Artwork timed out')), 15000);
      image.onload = () => {
        clearTimeout(timer);
        resolve(image);
      };
      image.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Artwork unavailable'));
      };
      image.src = url.href;
    });
  }

  async function poster(gift, faction) {
    const [scene, guardian, item] = await Promise.all([
      loadArt(faction.art).catch(() => null),
      loadArt(gift.creature.file),
      loadArt(gift.weapon.file)
    ]);
    const canvas = document.createElement('canvas');
    const w = canvas.width = 1080;
    const h = canvas.height = 1350;
    const ctx = canvas.getContext('2d', { alpha: false });
    const gold = '#f0c782';
    const ice = '#9cefff';
    const ivory = '#fff6df';
    const serif = 'Georgia, "Times New Roman", serif';
    const sans = 'Arial, sans-serif';
    ctx.imageSmoothingQuality = 'high';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    function fade(y, size, stops) {
      const gradient = ctx.createLinearGradient(0, y, 0, y + size);
      for (const [offset, color] of stops) gradient.addColorStop(offset, color);
      return gradient;
    }

    function glow(x, y, radius, color) {
      const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
      light.addColorStop(0, color);
      light.addColorStop(1, 'transparent');
      ctx.fillStyle = light;
      ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }

    function stroke(path, color, width = 1.5) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(new Path2D(path));
    }

    const spark = new Path2D('M0 -1 Q.08 -.1 .72 0 Q.08 .1 0 1 Q-.08 .1 -.72 0 Q-.08 -.1 0 -1');
    function star(x, y, size, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.fillStyle = color;
      ctx.fill(spark);
      ctx.restore();
    }

    // Mirror the same engraving into all four corners of a frame.
    function frame(x, y, width, height, scale) {
      ctx.strokeStyle = '#d4ac6e';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);
      for (const sx of [1, -1]) {
        for (const sy of [1, -1]) {
          ctx.save();
          ctx.translate(sx === 1 ? x : x + width, sy === 1 ? y : y + height);
          ctx.scale(sx * scale, sy * scale);
          stroke('M0 135 L7 91 V48 Q7 7 48 7 H91 L135 0 M0 50 L50 0', gold, 2);
          stroke('M0 80 Q13 18 72 12 M80 0 Q18 13 12 72', gold);
          stroke('M0 0 L13 5 L18 18 L5 13 Z', ivory, 2);
          star(26, 26, 13, ice);
          ctx.restore();
        }
      }
    }

    function label(text, x, y, font, color, width, tracking = 0) {
      ctx.font = font;
      ctx.letterSpacing = tracking + 'px';
      ctx.fillStyle = color;
      ctx.fillText(text, x + tracking / 2, y, width);
    }

    function illustrate(image, x, category, name) {
      const size = 416;
      const top = 542;
      const left = x - size / 2;
      const width = size * image.width / image.height;
      label(category, x, 502, 'bold 24px ' + sans, ice, 390, 6);

      // Portraits keep their full height, flanked by engraved side panels.
      if (width < size) {
        ctx.fillStyle = fade(top, size, [[0, '#040f20'], [.5, '#0e3a5c'], [1, '#040f20']]);
        ctx.fillRect(left, top, size, size);
        for (const sign of [-1, 1]) {
          const rail = x + sign * (width / 2 + 5);
          stroke(`M${rail} ${top} v${size}`, gold);
          const mid = x + sign * (width + size) / 4;
          stroke(`M${mid} 594 v91 l21 65 -21 65 v91 M${mid} 685 l-21 65 21 65`, '#d4ac6ea8');
          star(mid, 750, 19, gold);
          for (const y of [585, 915]) star(mid, y, 7, ice);
        }
      }
      ctx.drawImage(image, x - width / 2, top, width, size);
      frame(left - 6, top - 6, size + 12, size + 12, .64);

      const font = 'bold 38px ' + serif;
      ctx.font = font;
      ctx.letterSpacing = '0px';
      if (name.includes(',')) {
        const [first, epithet] = name.split(', ');
        label(first + ',', x, 1014, font, ivory, 442);
        label(epithet, x, 1058, 'italic 36px ' + serif, ivory, 442);
      } else if (ctx.measureText(name).width > 442) {
        const words = name.split(' ');
        const split = Math.ceil(words.length / 2);
        label(words.slice(0, split).join(' '), x, 1014, font, ivory, 442);
        label(words.slice(split).join(' '), x, 1058, font, ivory, 442);
      } else {
        label(name, x, 1034, font, ivory, 442);
      }
    }

    ctx.fillStyle = '#041225';
    ctx.fillRect(0, 0, w, h);
    glow(540, 760, 710, '#125584');
    glow(540, 1210, 460, '#082b47');
    const trio = scene && faction.id === 'legion';
    if (trio) {
      // Allow for Gabriel's halo above the other two faces and Rose's mic below.
      ctx.fillStyle = '#021022';
      ctx.fillRect(0, 0, w, 485);
      ctx.drawImage(scene, 150, 94, 780, 780 * scene.height / scene.width);
      const sides = ctx.createLinearGradient(150, 0, 930, 0);
      sides.addColorStop(0, '#021022');
      sides.addColorStop(.16, '#02102200');
      sides.addColorStop(.84, '#02102200');
      sides.addColorStop(1, '#021022');
      ctx.fillStyle = sides;
      ctx.fillRect(150, 94, 780, 391);
    } else if (scene) {
      // Keep faces below the masthead and above the faction name.
      const focusY = { ragnorir: 0, mi6: .07, order: .59 }[faction.id] ?? .5;
      const scale = Math.max(w / scene.width, 419 / scene.height);
      const sw = w / scale;
      const sh = 419 / scale;
      ctx.drawImage(scene, (scene.width - sw) / 2, (scene.height - sh) * focusY, sw, sh, 0, 66, w, 419);
    } else {
      glow(540, 205, 350, '#1476a2');
      star(540, 205, 98, ivory);
    }
    ctx.fillStyle = fade(0, 485, trio ? [
      [.195, '#021022'], [.24, '#02102200'], [.52, '#04122500'], [.72, '#041225cf'], [.94, '#041225']
    ] : [
      [.14, '#021022'], [.19, '#021022b8'], [.32, '#02102200'],
      [.46, '#02102200'], [.72, '#041225d8'], [.94, '#041225'], [1, '#041225']
    ]);
    ctx.fillRect(0, 0, w, 485);
    ctx.fillStyle = fade(485, 225, [[0, '#041225'], [1, '#04122500']]);
    ctx.fillRect(0, 485, w, 225);

    // A fixed star field keeps repeated downloads of one result identical.
    for (let i = 1; i < 390; i++) {
      const x = i * 433 % w;
      const y = i * i * 137 % 1349;
      if (trio && x > 245 && x < 835 && y < 330) continue;
      if (x > 70 && x < 1010 && (y < 112 || (y > 307 && y < 524) || y > 976)) continue;
      star(x, y, i % 13 === 0 ? 8 : 3, i % 2 ? '#ffd79099' : '#87e6ff88');
    }
    ctx.strokeStyle = '#cdb37d99';
    ctx.lineWidth = 1;
    ctx.strokeRect(15.5, 15.5, w - 31, h - 31);
    frame(26, 26, w - 52, h - 52, 1);
    stroke('M91 79 H165 M915 79 H989 M245 332 H363 M717 332 H835', gold);
    for (const x of [175, 905]) star(x, 79, 12, gold);
    for (const x of [373, 707]) star(x, 332, 11, gold);
    label(title.toUpperCase(), 540, 80, 'bold 30px ' + serif, ivory, 690, 4);
    label('MY ALLEGIANCE', 540, 333, 'bold 24px ' + sans, ice, 293, 5);
    const gilt = fade(357, 87, [[0, '#fff7cd'], [.46, '#ffefbf'], [1, '#dda056']]);
    ctx.save();
    ctx.shadowColor = '#010814';
    ctx.shadowBlur = 16;
    label(faction.name.replace("'", '\u2019').toUpperCase(), 540, 413, 'bold 104px ' + serif, gilt, 945, 4);
    ctx.restore();

    illustrate(guardian, 299, 'GUARDIAN', gift.creature.name);
    illustrate(item, 781, 'HOLY ITEM', gift.weapon.name);
    stroke('M540 504 V996 M100 1120 H500 M580 1120 H980', '#bda677a8');
    glow(540, 750, 95, '#1a9fe0a8');
    stroke('M540 674 L559 750 L540 826 L521 750 Z M540 719 L578 750 L540 781 L502 750 Z', gold, 2);
    star(540, 750, 50, ivory);
    glow(540, 1120, 68, '#1674a5');
    stroke('M506 1120 L540 1105 L574 1120 L540 1135 Z', gold, 2);
    star(540, 1120, 32, ivory);
    label(question, 540, 1193, 'italic 55px ' + serif, ivory, 945);
    label(domain + '/faction-quiz', 540, 1263, 'bold 34px ' + sans, ice, 933, 1);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png');
    });
  }

  function mount(container, gift, faction) {
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const origin = local ? location.origin : 'https://' + domain;
    const url = new URL('/' + faction.resultPage, origin).href;
    const text = `I joined ${faction.name}. ${question}`;
    const filename = `silver-clouds-${faction.id}.png`;
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.className = 'share-status';
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'primary btn-share-result';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'secondary btn-save-card';
    save.textContent = 'Save card';
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'plain preview-card';
    preview.textContent = 'Preview card';
    preview.hidden = true;
    preview.setAttribute('aria-haspopup', 'dialog');
    container.replaceChildren(share, save, preview, status);

    let png;
    let payload;
    function shareData() {
      if (!navigator.share || !navigator.canShare || !window.File) return null;
      try {
        const files = [new File([png], filename, { type: 'image/png' })];
        const data = { title: faction.name + ' | ' + title, text, url, files };
        return navigator.canShare(data) ? data : null;
      } catch {
        return null;
      }
    }

    async function prepare() {
      // Generate in advance so the share sheet opens within the click gesture.
      save.disabled = true;
      share.disabled = Boolean(navigator.share && navigator.canShare && window.File);
      share.textContent = share.disabled ? 'Share card' : 'Copy invite';
      const pending = 'Preparing your card\u2026';
      status.textContent = pending;
      try {
        png = await poster(gift, faction);
        preview.hidden = false;
        payload = shareData();
        if (status.textContent === pending) status.textContent = '';
        save.textContent = 'Save card';
      } catch {
        if (status.textContent === pending) status.textContent = 'Card unavailable. You can still copy the invite.';
        save.textContent = 'Retry card';
      }
      share.textContent = payload ? 'Share card' : 'Copy invite';
      share.disabled = save.disabled = false;
    }

    preview.addEventListener('click', () => {
      if (!png) return;
      const dialog = document.createElement('dialog');
      dialog.className = 'card-view';
      dialog.setAttribute('aria-label', 'Your illustrated card');
      const art = new Image();
      art.alt = [faction.name, gift.creature.name, gift.weapon.name].join(' · ');
      art.src = URL.createObjectURL(png);
      const close = document.createElement('button');
      close.textContent = 'Close';
      close.className = 'plain';
      close.addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => {
        URL.revokeObjectURL(art.src);
        dialog.remove();
      });
      dialog.append(art, close);
      document.body.append(dialog);
      dialog.showModal();
    });

    save.addEventListener('click', () => {
      if (!png) return prepare();
      const link = document.createElement('a');
      link.download = filename;
      link.href = URL.createObjectURL(png);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });

    share.addEventListener('click', async () => {
      const native = payload && navigator.share;
      const invite = text + '\n' + url;
      share.disabled = true;
      status.textContent = '';
      try {
        if (native) {
          await navigator.share(payload);
          status.textContent = 'Card shared.';
        } else {
          await navigator.clipboard.writeText(invite);
          status.textContent = 'Invite copied.';
        }
      } catch (error) {
        if (native) {
          if (error?.name === 'AbortError') return;
          payload = null;
          share.textContent = 'Copy invite';
          status.textContent = 'Sharing unavailable. Copy the invite instead.';
        } else {
          const manual = document.createElement('textarea');
          manual.readOnly = true;
          manual.value = invite;
          manual.setAttribute('aria-label', 'Invite to copy');
          status.append('Copy this invite manually. ', manual);
          manual.select();
        }
        return;
      } finally {
        share.disabled = false;
      }
      if (window.GloryTracker?.increment('shareAllegiance')) {
        const count = document.querySelector('#glory-widget .glory-count');
        if (count) count.textContent = GloryTracker.getStore().personal;
        status.textContent += ' +1 Glory';
      }
    });
    prepare();
  }

  window.FactionShare = { mount };
})();

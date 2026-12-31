(function () {
  'use strict';

  // One selection for each product, shared across its card and feature section.
  const products = [
    { cat: 'creatine', key: 'creatine', param: 'creatine-gummies', detail: 'gummies-info', feature: 'gummies' },
    { cat: 'greens', key: 'greens', param: 'greens', detail: 'super-greens-info', feature: 'super-greens' },
    { cat: 'caffeine', key: 'energy', param: 'energy', detail: 'caffeine-info', feature: 'energy-shop' },
    { cat: 'protein-gummies', key: 'protein', param: 'protein-gummies', detail: 'protein-gummies-info' },
    { cat: 'hydration', key: 'hydration', param: 'hydration', detail: 'hydration-info', feature: 'hydration-home' },
    { cat: 'nootropic', key: 'nootropic', param: 'nootropic', detail: 'nootropic-info', feature: 'nootropic-home' }
  ];
  // Keep the existing "pouch" deep links. One cart unit is the entire bag.
  const bag = { packs: 30, each: 10 };
  const total = bag.packs * bag.each;
  const bagLabel = bag.packs + '-pack of ' + bag.each;
  const packages = {
    container: { label: 'Tub', subtitle: '60 gummies', count: 60, detail: 'Tub · 60 gummies' },
    sticks: { label: 'Stick packs', subtitle: '30 sticks', count: 30, detail: '30 sticks' },
    pouch: {
      label: bagLabel, subtitle: total + ' gummies', count: total,
      detail: bagLabel + ' · ' + total + ' gummies'
    }
  };
  // Drink mixes are one-time purchases. Gummy serving sizes do not apply.
  const drinkMixes = {
    creatine: {
      price: 30.00,
      description: 'Creatine and collagen peptides in a powdered drink mix. Each bag holds 30 pre-measured sticks.',
      ingredients: 'Creatine monohydrate and bovine collagen peptides.'
    },
    greens: {
      price: 34.99,
      description: 'Greens, mushrooms, prebiotic fiber and vitamins in a powdered drink mix. Each bag holds 30 pre-measured sticks.',
      ingredients: 'Spirulina, kale, spinach, broccoli, shiitake mushroom extract, chicory root inulin, vitamin C and vitamin B6.'
    },
    hydration: {
      price: 34.99,
      description: 'Electrolytes, magnesium, zinc and vitamin C in a powdered drink mix. Each bag holds 30 pre-measured sticks.',
      ingredients: 'Electrolytes, magnesium, zinc and vitamin C.'
    }
  };
  const stickPhoto = (product, slug) => 'img/drink-sticks/' + product.key + '-' + slug + '.webp?v=ck2';
  // One-time prices. The cart takes 25% off the subscribable package and ships it free.
  // Each product's subscription package clears 3x LTV:CAC (see claude/gummy-pricing.md).
  const containerPrices = {
    creatine: 54.99, greens: 24.99, energy: 24.99, protein: 29.99, hydration: 24.99, nootropic: 24.99
  };
  const bagPrices = {
    greens: 79.99, energy: 79.99, protein: 119.99, hydration: 79.99, nootropic: 84.99
  };
  // Only gummies packaged in single-serving pouches offer a bag.
  const hasBag = product => Object.hasOwn(bagPrices, product.key);
  const subPackage = product => hasBag(product) ? 'pouch' : 'container';
  const query = new URLSearchParams(location.search);
  const targeted = products.some(product => query.has(product.param));

  // Old links keep their creatine flavor and land on the available container.
  if (query.get('package') === 'pouch' && query.has('creatine-gummies') &&
      !products.some(p => hasBag(p) && query.has(p.param))) {
    query.delete('package');
    history.replaceState(history.state, '', location.pathname + '?' + query + location.hash);
  }

  function flavorKey(button) {
    return (button.dataset.v || button.textContent.trim()).toLowerCase().replace(/ /g, '-');
  }

  function packagePicker(name, formats) {
    const picker = document.createElement('div');
    picker.className = 'gummy-pack';
    const withSticks = formats.includes('sticks');
    if (withSticks) picker.classList.add('has-sticks');
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', name.replace(/ Gummies$/, '') + ' format');
    for (const key of formats) {
      const pack = packages[key];
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.package = key;
      // The cart reads data-v on each pressed option.
      button.dataset.v = pack.detail;
      button.append(pack.label, document.createElement('small'));
      button.lastChild.textContent = pack.subtitle;
      picker.append(button);
    }
    return picker;
  }

  // Let shoppers read the fine print at full size without losing their selection.
  function showLabel(image) {
    const dialog = document.createElement('dialog');
    dialog.className = 'pouch-label';
    dialog.setAttribute('aria-label', image.alt);
    const photo = new Image();
    photo.src = image.src;
    photo.alt = image.alt;
    const view = document.createElement('div');
    view.className = 'label-view';
    view.append(photo);
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', image.dataset.packet ? 'Close bag label' : 'Close stick pack photo');
    close.textContent = '×';
    // The individual pouch is a second label view of the same bag.
    if (image.dataset.packet) {
      const options = document.createElement('div');
      options.className = 'label-options';
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', 'Package photos');
      const photos = [
        { label: bagLabel, src: image.src, alt: image.alt },
        { label: 'Inner pouch', src: image.dataset.packet, alt: image.dataset.packetAlt }
      ];
      photos.forEach((item, index) => {
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.textContent = item.label;
        choice.setAttribute('aria-pressed', String(index === 0));
        choice.addEventListener('click', () => {
          for (const button of options.children) {
            button.setAttribute('aria-pressed', String(button === choice));
          }
          photo.src = item.src;
          photo.alt = item.alt;
          dialog.setAttribute('aria-label', item.alt);
          centerPhoto();
        });
        options.append(choice);
      });
      dialog.append(options);
    }
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'label-zoom';
    zoom.textContent = '+';
    zoom.setAttribute('aria-label', 'Zoom in');
    zoom.addEventListener('click', () => {
      const magnified = view.classList.toggle('magnified');
      zoom.textContent = magnified ? '−' : '+';
      zoom.setAttribute('aria-label', magnified ? 'Fit image' : 'Zoom in');
      centerPhoto();
    });
    dialog.append(zoom, view, close);
    dialog.addEventListener('click', event => {
      if (!event.target.closest('.label-options, .label-zoom')) dialog.close();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
    function centerPhoto() {
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
    }
    centerPhoto();
  }

  function enableLabelView(image, active) {
    const button = image.closest('.pouch-zoom');
    if (active && !button) {
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'pouch-zoom';
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.addEventListener('click', () => showLabel(image));
      image.replaceWith(zoom);
      zoom.append(image);
    } else if (!active && button) {
      button.replaceWith(image);
    }
    if (active) image.parentNode.setAttribute('aria-label', 'Enlarge label for ' + image.alt);
  }

  // Mockup specifications. The same serving data supplies all three package backs.
  const nutrition = {
    creatine: {
      serving: 1, weight: 9, gramsSugar: 1,
      highlight: '3 g creatine per gummy',
      rows: [
        ['Calories', '15', ''],
        ['Total Carbohydrate', '4 g', '1%'],
        ['Dietary Fiber', '2 g', '7%'],
        ['Total Sugars', '1 g', '†'],
        ['Includes 1 g Added Sugars', '', '2%'],
        ['Sodium', '10 mg', '<1%'],
        ['Creatine (from monohydrate)', '3 g', '†'],
        ['Bovine collagen peptides', '300 mg', '†']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Resistant tapioca dextrin, water, cane sugar, tapioca maltodextrin, pectin, natural flavor, citric acid, sodium citrate, beet juice (color), monk fruit extract, sucralose.',
        'blue-raspberry': 'Resistant tapioca dextrin, water, cane sugar, tapioca maltodextrin, pectin, natural flavor, citric acid, sodium citrate, butterfly pea flower extract (color), monk fruit extract, sucralose.',
        'sour-apple': 'Resistant tapioca dextrin, water, cane sugar, tapioca maltodextrin, pectin, natural flavor, citric acid, sodium citrate, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: '',
      note: 'Take 2 to 3 gummies a day. Do not exceed 3 gummies per day.'
    },
    greens: {
      serving: 10, weight: 25, gramsSugar: 8,
      highlight: '80 mg vitamin C per serving',
      rows: [
        ['Calories', '60', ''],
        ['Total Carbohydrate', '18 g', '7%'],
        ['Dietary Fiber', '6 g', '21%'],
        ['Soluble Fiber', '6 g', '†'],
        ['Total Sugars', '8 g', '†'],
        ['Includes 8 g Added Sugars', '', '16%'],
        ['Vitamin C (ascorbic acid)', '80 mg', '89%'],
        ['Vitamin B6 (pyridoxine HCl)', '1.7 mg', '100%'],
        ['Sodium', '25 mg', '1%'],
        ['Spirulina powder', '250 mg', '†'],
        ['Kale leaf', '200 mg', '†'],
        ['Spinach leaf', '150 mg', '†'],
        ['Broccoli floret', '150 mg', '†'],
        ['Shiitake fruiting body extract', '150 mg', '†']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Cane sugar, chicory root inulin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, beet juice (color), monk fruit extract, sucralose.',
        'blue-raspberry': 'Cane sugar, chicory root inulin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), monk fruit extract, sucralose.',
        'sour-apple': 'Cane sugar, chicory root inulin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: '',
      note: ''
    },
    energy: {
      serving: 10, weight: 25, gramsSugar: 8,
      highlight: '5 mg caffeine per gummy',
      rows: [
        ['Calories', '60', ''],
        ['Total Carbohydrate', '17 g', '6%'],
        ['Dietary Fiber', '5 g', '18%'],
        ['Total Sugars', '8 g', '†'],
        ['Includes 8 g Added Sugars', '', '16%'],
        ['Sodium', '25 mg', '1%'],
        ['L-carnitine', '1000 mg', '†'],
        ['Citicoline', '250 mg', '†'],
        ['L-theanine (tea leaf)', '100 mg', '†'],
        ['Caffeine', '50 mg', '†']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, beet juice (color), monk fruit extract, sucralose.',
        'blue-raspberry': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), monk fruit extract, sucralose.',
        'sour-apple': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: '',
      note: 'Contains caffeine. Adults only. Each gummy contains 5 mg of caffeine.'
    },
    protein: {
      serving: 10, weight: 50, gramsSugar: 8,
      highlight: '2 g protein per gummy',
      rows: [
        ['Calories', '140', ''],
        ['Total Carbohydrate', '17 g', '6%'],
        ['Dietary Fiber', '6 g', '21%'],
        ['Soluble Fiber', '6 g', '†'],
        ['Total Sugars', '8 g', '†'],
        ['Includes 7 g Added Sugars', '', '14%'],
        ['Protein (whey protein isolate)', '20 g', '40%'],
        ['Calcium', '120 mg', '9%'],
        ['Sodium', '60 mg', '3%'],
        ['Potassium', '110 mg', '2%']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Water, cane sugar, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, beet juice (color), sodium citrate, monk fruit extract, sucralose.',
        'blue-raspberry': 'Water, cane sugar, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, butterfly pea flower extract (color), sodium citrate, monk fruit extract, sucralose.',
        'sour-apple': 'Water, cane sugar, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: 'Milk',
      note: 'Notice: Use this product as a food supplement only. Do not use for weight reduction.'
    },
    hydration: {
      serving: 10, weight: 25, gramsSugar: 8,
      highlight: '200 mg sodium per serving',
      rows: [
        ['Calories', '60', ''],
        ['Total Carbohydrate', '17 g', '6%'],
        ['Dietary Fiber', '5 g', '18%'],
        ['Total Sugars', '8 g', '†'],
        ['Includes 8 g Added Sugars', '', '16%'],
        ['Vitamin C (ascorbic acid)', '90 mg', '100%'],
        ['Magnesium (as citrate)', '50 mg', '12%'],
        ['Zinc (as citrate)', '3 mg', '27%'],
        ['Sodium (as citrate)', '200 mg', '9%'],
        ['Potassium (as citrate)', '150 mg', '3%']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, beet juice (color), monk fruit extract, sucralose.',
        'blue-raspberry': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, butterfly pea flower extract (color), monk fruit extract, sucralose.',
        'sour-apple': 'Cane sugar, water, resistant tapioca dextrin, tapioca maltodextrin, pectin, citric acid, natural flavor, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: '',
      note: 'Enjoy with water.'
    },
    nootropic: {
      serving: 10, weight: 25, gramsSugar: 8,
      highlight: '1,000 mg mushroom extracts per serving',
      rows: [
        ['Calories', '60', ''],
        ['Total Carbohydrate', '18 g', '7%'],
        ['Dietary Fiber', '6 g', '21%'],
        ['Total Sugars', '8 g', '†'],
        ['Includes 8 g Added Sugars', '', '16%'],
        ['Sodium', '25 mg', '1%'],
        ['Lion’s mane', '300 mg', '†'],
        ['Cordyceps', '200 mg', '†'],
        ['Reishi', '150 mg', '†'],
        ['Maitake', '150 mg', '†'],
        ['Chaga (sclerotium)', '100 mg', '†'],
        ['Coriolus (turkey tail)', '100 mg', '†']
      ],
      ingredientsByFlavor: {
        'watermelon': 'Cane sugar, resistant tapioca dextrin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, beet juice (color), monk fruit extract, sucralose.',
        'blue-raspberry': 'Cane sugar, resistant tapioca dextrin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), monk fruit extract, sucralose.',
        'sour-apple': 'Cane sugar, resistant tapioca dextrin, water, tapioca maltodextrin, pectin, citric acid, natural flavor, sodium citrate, butterfly pea flower extract (color), turmeric (color), monk fruit extract, sucralose.'
      },
      allergen: '',
      note: '10:1 mushroom extracts from fruiting bodies, except chaga from sclerotium.'
    }
  };

  function factsPanel(facts, slug, withBag) {
    const [calories, ...lines] = facts.rows;
    const active = lines.findIndex(([name, , dv]) =>
      dv === '†' && !['Total Sugars', 'Soluble Fiber'].includes(name));
    const rows = lines.map(([name, amount, dv], index) => {
      const inset = /^(Includes |Soluble Fiber)/.test(name) ? ' i2'
        : /^(Total Sugars|Dietary Fiber)/.test(name) ? ' i1' : '';
      const label = /^(Total Carbohydrate|Protein|Sodium)/.test(name) ? '<b>' + name + '</b>' : name;
      const rule = index === active - 1 || index === lines.length - 1 ? ' thick' : '';
      return `<div class="r${inset}${rule}"><span>${label}${amount ? ' ' + amount : ''}</span><b>${dv.replace('<', '&lt;')}</b></div>`;
    });
    return `
      <section class="nf" aria-label="Supplement Facts">
        <h3>Supplement Facts</h3>
        <div class="srv">
          <div><b>Serving size</b><b>${facts.serving === 1 ? '1 gummy' : facts.serving + ' gummies'} (${facts.weight} g)</b></div>
          <div>Servings per container <b class="gf-servings"></b></div>
        </div>
        <div class="cal"><span>Calories</span><span>${calories[1]}</span></div>
        <div class="dvh"><span>Amount per serving</span><span>% Daily Value*</span></div>
        ${rows.join('')}
        <p class="foot">* Percent Daily Values are based on a 2,000 calorie diet.<br>
          † Daily Value not established.</p>
      </section>
      <div class="sh-extra">
        <p><b>Other ingredients</b> · ${facts.ingredientsByFlavor[slug]}</p>
        ${facts.allergen ? `<p><b>Contains ${facts.allergen.toLowerCase()}.</b></p>` : ''}
        ${facts.note ? `<p><b>${facts.note}</b></p>` : ''}
        <p><b>Keep out of reach of children.</b></p>
        <p><b>Up to 1 g of sugar per gummy</b>${withBag ? ' · ' + facts.gramsSugar * bag.each / facts.serving + ' g total sugars per 10-gummy pouch.' : ''}</p>
        <p class="gf-net"></p>
      </div>`;
  }


  // Short line and "In every serving" chips for the facts sheet, laid out like the bottle sheet.
  const sheetCopy = {
    creatine: ['Take 2 to 3 gummies a day for 6 to 9 g of creatine. The healthy range is 5 to 10 g a day.',
      [['3g', 'creatine'], ['300mg', 'collagen'], ['2g', 'fiber']]],
    greens: ['Spirulina, kale, spinach, broccoli, mushrooms and prebiotic fiber, plus vitamin C.',
      [['900mg', 'greens + mushrooms'], ['6g', 'prebiotic fiber'], ['89%', 'vitamin C']]],
    energy: ['Caffeine, L-carnitine, L-theanine and citicoline. 5 mg caffeine per gummy.',
      [['50mg', 'caffeine'], ['100mg', 'L-theanine'], ['1,000mg', 'L-carnitine']]],
    protein: ['Whey protein isolate with its natural BCAAs and soluble fiber. 2 g protein per gummy.',
      [['20g', 'protein'], ['6g', 'fiber'], ['9%', 'calcium']]],
    hydration: ['Electrolytes, magnesium, zinc and vitamin C in every heart. Enjoy with water.',
      [['200mg', 'sodium'], ['100%', 'vitamin C'], ['27%', 'zinc']]],
    nootropic: ['Lion\u2019s mane, cordyceps, reishi, maitake, chaga and coriolus in every heart.',
      [['1,000mg', 'mushroom extracts'], ['6', 'mushrooms'], ['6g', 'fiber']]]
  };

  function showNutrition(product, name, flavor, format, trigger, ctl) {
    const mix = format === 'sticks' && drinkMixes[product.key];
    const facts = nutrition[product.key];
    const slug = flavor.toLowerCase().replace(/ /g, '-');
    const folder = slug === 'watermelon' ? '' : slug + '/';
    const [blurb, chips] = mix
      ? ['30 sticks per bag. Tear open a stick, pour the powder into water and stir.', []]
      : sheetCopy[product.key];
    const views = mix ? [] : [['container', 'Tub', packages.container.subtitle, packages.container.count]];
    if (!mix && hasBag(product)) views.push(
      ['bag', bagLabel, packages.pouch.subtitle, total],
      ['pouch', 'Inner pouch', bag.each + ' gummies', bag.each]
    );
    const dialog = document.createElement('dialog');
    dialog.className = 'sheet gummy-facts';
    if (mix) dialog.classList.add('mix-sheet');
    dialog.setAttribute('aria-labelledby', 'gf-name gf-flavor');
    dialog.innerHTML = `
      <div class="sh-grab"><span aria-hidden="true"></span>
        <button type="button" class="gf-back">← Back to ${mix ? 'ingredients' : 'facts'}</button>
        <button type="button" class="gf-fit">Fit package</button>
        <button type="button" class="sh-x press gf-close" aria-label="Close ${mix ? 'ingredients' : 'nutrition facts'}" autofocus>×</button>
      </div>
      <div class="sh-body">
        <div class="sh-l">
          <div class="sh-top">
            <button type="button" class="bimg gf-photo" aria-pressed="false"><img alt=""><span class="gf-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg></span></button>
            <div class="gf-info">
              <h2 id="gf-flavor"></h2>
              <p class="kind" id="gf-name"></p>
              <p class="d">${blurb}</p>
            </div>
          </div>
          <div class="sh-size three gf-options" role="group" aria-label="Package"></div>
          <button type="button" class="btn sh-add gf-add"></button>
          ${mix ? '' : `<div class="sh-ben"><b>In every serving</b><ul>${chips.map(([v, l]) => '<li><i>' + v + '</i>' + l + '</li>').join('')}</ul><a href="products.html#${product.detail}">Why it matters →</a></div>`}
        </div>
        <div class="sh-r">${mix ? `<div class="sh-ben mix-copy"><b>Key ingredients</b><p>${mix.ingredients}</p></div>` : factsPanel(facts, slug, hasBag(product))}</div>
      </div>`;
    const find = selector => dialog.querySelector(selector);
    const body = find('.sh-body');
    const photo = find('.gf-photo');
    const image = find('img');
    const choices = find('.gf-options');
    const back = find('.gf-back');
    const fit = find('.gf-fit');
    const addButton = find('.gf-add');
    let shown = -1;
    find('#gf-flavor').textContent = flavor;

    function select(index) {
      if (mix) {
        find('#gf-name').textContent = name;
        addButton.textContent = 'Add to cart · $' + mix.price.toFixed(2);
        image.alt = name + ', ' + flavor;
        image.src = stickPhoto(product, slug);
        photo.setAttribute('aria-label', 'Enlarge stick pack photo');
        return;
      }
      const [key, label, subtitle, count] = views[index];
      Array.from(choices.children).forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
      });
      const buy = key === 'container' ? 'container' : 'pouch';
      if (ctl && index !== shown) ctl.setFormat(buy);
      shown = index;
      find('#gf-name').innerHTML = '<span class="swl"><span>Lovely</span></span> ' + name.replace(/^Lovely /, '') + ' · ' + count + ' gummies';
      addButton.textContent = 'Add ' + flavor + ' ' + (buy === 'container' ? 'tub' : bagLabel) + ' to cart';
      find('.gf-servings').textContent = count / facts.serving;
      find('.gf-net').textContent = 'Net weight · ' + (count * facts.weight / facts.serving).toLocaleString('en-US') + ' g';
      image.alt = name + ', ' + flavor + ', ' + label + ' back with Supplement Facts and ingredients';
      photo.setAttribute('aria-label', 'Enlarge ' + label.toLowerCase() + ' label');
      image.src = 'img/gummy-facts/' + folder + product.key + '-' + key + '.webp?v=th1';
    }
    views.forEach(([, label, subtitle], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = '<b>' + label + '</b><span>' + subtitle + '</span>';
      button.addEventListener('click', () => select(i));
      choices.append(button);
    });
    if (views.length < 2) choices.remove();
    shown = format === 'pouch' && hasBag(product) ? 1 : 0;
    select(shown);
    addButton.addEventListener('click', () => {
      const add = ctl && ctl.add();
      if (!add) return;
      add.click();
      addButton.textContent = '\u2713 Added to cart';
      clearTimeout(addButton.t);
      addButton.t = setTimeout(() => select(shown), 1600);
    });
    find('.sh-ben a')?.addEventListener('click', () => dialog.close());

    // In the full-size view, center the printed panel rather than the empty lid.
    function centerPanel() {
      if (!dialog.classList.contains('gf-large')) return;
      body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2;
      body.scrollTop = body.scrollHeight * 0.57 - body.clientHeight / 2;
    }
    function fitPackage(fitted) {
      dialog.classList.toggle('gf-fitted', fitted);
      fit.textContent = fitted ? 'Zoom in' : 'Fit package';
      photo.setAttribute('aria-label', fit.textContent);
      photo.setAttribute('aria-pressed', String(!fitted));
      centerPanel();
    }
    image.addEventListener('load', centerPanel);
    let returnTo, scrollTop;
    function magnify(on, opener) {
      if (on) {
        returnTo = opener;
        scrollTop = dialog.scrollTop;
      }
      dialog.classList.toggle('gf-large', on);
      if (on) {
        dialog.scrollTop = 0;
        back.focus({preventScroll: true});
        fitPackage(true);
      } else {
        dialog.classList.remove('gf-fitted');
        photo.setAttribute('aria-pressed', 'false');
        photo.setAttribute('aria-label', 'Enlarge label');
        dialog.scrollTop = scrollTop;
        returnTo.focus({preventScroll: true});
      }
    }
    const toggleFit = () => fitPackage(!dialog.classList.contains('gf-fitted'));
    fit.addEventListener('click', toggleFit);
    photo.addEventListener('click', () => {
      if (dialog.classList.contains('gf-large')) toggleFit();
      else magnify(true, photo);
    });
    back.addEventListener('click', () => magnify(false));
    dialog.addEventListener('cancel', event => {
      if (dialog.classList.contains('gf-large')) {
        event.preventDefault();
        magnify(false);
      }
    });
    find('.gf-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      dialog.remove();
      trigger.focus({preventScroll: true});
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  }

  products.forEach(product => {
    const card = document.querySelector('.st-card[data-cat="' + product.cat + '"]');
    const detail = document.getElementById(product.detail);
    const feature = product.feature && document.getElementById(product.feature);
    const roots = [card, detail, feature].filter(Boolean);
    if (!roots.length) return;

    const name = card ? card.dataset.gname : 'Lovely Energy Gummies';
    const mix = drinkMixes[product.key];
    const stickName = name.replace(/ Gummies$/, ' Stick Packs');
    const formats = ['container'];
    if (hasBag(product)) formats.push('pouch');
    if (mix) formats.push('sticks');

    // Save the original product copy so the gummy directions return on switching back.
    const copy = [];
    function alternate(element, text) {
      if (element) copy.push({ element, original: element.textContent, html: element.innerHTML, text });
    }
    if (mix) {
      alternate(card?.querySelector('.st-body h3 a em'), 'Stick Packs');
      alternate(detail?.querySelector('.crx-info h3 em, #sg-product-title em, #hydration-product-title em'), 'Stick Packs');
      alternate(detail?.querySelector('.fit-d'), mix.description);
      if (product.key === 'creatine') {
        alternate(document.querySelector('#h-crall em'), 'Mix with water.');
        alternate(feature?.querySelector('.tag.new'), stickName);
        alternate(feature?.querySelector('#h-gmhome em'), 'by the stick.');
        alternate(feature?.querySelector('.lead'), mix.description);
        alternate(feature?.querySelector('.ctas .btn'), 'See the stick packs');
      } else if (product.key === 'greens') {
        alternate(detail?.querySelector('.why li:last-child span'), 'Ascorbic acid.');
      }
    }
    const views = roots.map(root => {
      const flavors = root.querySelector('.st-sw, .gm-flv, #gm-chips, .sg-flavors, .caff-choices');
      const picker = packagePicker(name, formats);
      const add = root.querySelector('[data-item-add]');
      if (mix) flavors.setAttribute('aria-label', 'Flavor');
      const label = root.querySelector('.sg-flavor-title, .caff-label, .crx-lbl');
      (label || flavors).before(picker);
      // Cards show the price on its own line; the larger sections carry it on the button.
      let priceLine = root.querySelector('.st-price');
      if (!priceLine && add && root === card) {
        priceLine = document.createElement('p');
        priceLine.className = 'st-price';
        priceLine.append(document.createElement('b'));
        add.before(priceLine);
      }
      let facts;
      if (root === card || root === detail) {
        facts = document.createElement('button');
        facts.type = 'button';
        facts.className = 'nf-link gummy-facts-link';
        facts.setAttribute('aria-haspopup', 'dialog');
        facts.addEventListener('click', () => {
          showNutrition(product, format === 'sticks' ? stickName : name, selected.dataset.v || selected.textContent.trim(), format, facts, {
            setFormat: f => { if (f !== format) { format = f; update(); } },
            add: () => root.querySelector('[data-item-add]')
          });
        });
        (priceLine || add).after(facts);
      }
      return {
        root, picker, flavors, add, priceLine, facts,
        image: root.querySelector('img'),
        buttons: Array.from(flavors.querySelectorAll('button'))
      };
    });

    // Resolve only known options, never values from the URL as asset paths.
    let selected = views[0].buttons.find(button => flavorKey(button) === query.get(product.param))
      || views[0].buttons.find(button => button.getAttribute('aria-pressed') === 'true');
    // Existing powder links keep their flavor and open the replacement format.
    const requested = query.get('package') === 'powder' && ['creatine', 'greens'].includes(product.key)
      ? 'sticks' : query.get('package');
    let format = formats.includes(requested) && (!targeted || query.has(product.param)) ? requested : 'container';

    function render() {
      const slug = flavorKey(selected);
      const flavor = selected.dataset.v || selected.textContent.trim();
      const pack = packages[format];
      const pouch = format === 'pouch';
      const isMix = format === 'sticks';
      const productName = isMix ? stickName : name;
      const params = new URLSearchParams([[product.param, slug]]);
      if (format !== 'container') params.set('package', format);
      const href = 'products.html?' + params + '#' + product.detail;
      const cardOption = card && views[0].buttons.find(button => flavorKey(button) === slug);
      const container = card ? (cardOption.dataset.img || card.dataset.gum.replace('{k}', slug))
        : 'img/gummies-satin/energy-shot/' + slug + '.webp?v=wt3';

      const amount = isMix ? mix.price : pouch ? bagPrices[product.key] : containerPrices[product.key];
      const shown = '$' + amount.toFixed(2);
      copy.forEach(({ element, html, text }) => { if (isMix) element.textContent = text; else element.innerHTML = html; });
      views.forEach(({ root, picker, buttons, image, add, priceLine, facts }) => {
        root.classList.toggle('mix-selected', isMix);
        if (facts) {
          facts.textContent = isMix ? 'Key ingredients' : 'Nutrition facts';
          facts.setAttribute('aria-label', facts.textContent + ' for ' + productName);
        }
        const option = buttons.find(button => flavorKey(button) === slug);
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button === option)));
        picker.querySelectorAll('button').forEach(button => {
          button.setAttribute('aria-pressed', String(button.dataset.package === format));
        });

        // Creatine uses separate tile and full-size container photos.
        const full = option.dataset.src || container.replace('_tile.webp', '.webp');
        const src = isMix ? stickPhoto(product, slug)
          : pouch ? 'img/pouches/' + product.key + '-' + slug + '.webp?v=wt3'
          : root === card ? container : full;
        if (image.getAttribute('src') !== src) image.src = src;
        image.alt = productName + ', ' + flavor + ', ' + (pouch || isMix ? pack.detail : pack.count + '-gummy container');
        if (root === detail) {
          if (pouch) {
            image.dataset.packet = 'img/pouches/' + product.key + '-single-' + slug + '.webp?v=wt3';
            image.dataset.packetAlt = name + ', ' + flavor + ', inner pouch of ' + bag.each + ' gummies';
          } else {
            delete image.dataset.packet;
            delete image.dataset.packetAlt;
          }
          enableLabelView(image, pouch || isMix);
        }
        root.querySelectorAll('[data-var], #gm-name, [data-sg-name], [data-hydration-name], [data-caff-name], [data-pg-name]')
          .forEach(el => { el.textContent = flavor; });
        root.querySelectorAll('[data-cnt]').forEach(el => { el.textContent = isMix ? pack.subtitle : pack.count + ' gummies'; });
        root.querySelectorAll('[data-pack-count]').forEach(el => { el.textContent = pack.count; });
        root.querySelectorAll('[data-pack-name]').forEach(el => { el.textContent = pouch || isMix ? 'bag' : 'tub'; });
        root.querySelectorAll('a[href*="#' + product.detail + '"]').forEach(link => { link.href = href; });

        if (add) {
          if (mix) add.dataset.name = productName;
          add.dataset.price = String(amount);
          add.dataset.sub = subPackage(product) === format ? '1' : '';
          const action = pouch ? 'Add ' + bagLabel : 'Add to cart';
          add.textContent = priceLine ? action : action + ' \u00b7 ' + shown;
        }
        if (priceLine) {
          priceLine.hidden = false;
          (priceLine.querySelector('b') || priceLine).textContent = shown;
        }
        if (root === card) {
          root.dataset.price = String(amount);
          if (mix) root.dataset.gname = productName;
        }
      });
      return href;
    }

    function update() {
      const href = render();
      if (detail && location.hash === '#' + product.detail) {
        history.replaceState(history.state, '', href);
      }
    }
    views.forEach(({ flavors, picker }) => {
      flavors.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        // Keep the generic shake swatch handler from restoring a container tile.
        event.stopPropagation();
        selected = button;
        update();
      });
      picker.addEventListener('click', event => {
        const button = event.target.closest('[data-package]');
        if (!button) return;
        format = button.dataset.package;
        update();
      });
    });
    render();
  });
}());

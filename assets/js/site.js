(() => {
  const chatExamples = {
    musculacao: {
      business: 'Academia do Bairro',
      messages: ['Oi! Vocês ainda estão abertos?', 'Oi, Bia! A gente te atende por aqui mesmo 😊', 'Queria conhecer a academia.', 'Claro! Quer marcar uma aula experimental amanhã?', 'Quero sim. Pode ser às 7h?'],
      stamp: '✓ Aula marcada · 07:00'
    },
    artes: {
      business: 'CT Raiz Jiu-Jitsu',
      messages: ['Oi! Nunca treinei jiu-jitsu. Posso fazer uma aula?', 'Pode sim, Rafa! Temos aula para iniciantes amanhã.', 'Preciso levar alguma coisa?', 'Traz roupa de treino e uma garrafinha. Quer às 19h?', 'Fechado!'],
      stamp: '✓ Aula experimental · 19:00'
    },
    beach: {
      business: 'Arena da Praça',
      messages: ['Oi! Tem quadra hoje à noite?', 'Temos um horário às 20h, Lu. Quer reservar?', 'Quero! Dá pra dividir o Pix com a dupla?', 'A reserva fica confirmada depois do Pix. Já te mando por aqui.', 'Perfeito, vou chamar meu parceiro!'],
      stamp: '✓ Quadra reservada · 20:00'
    }
  };

  document.querySelectorAll('[data-chat-kind]').forEach((demo) => {
    const setChat = (kind, animate = true) => {
      const example = chatExamples[kind] || chatExamples.musculacao;
      demo.dataset.chatKind = kind;
      const business = demo.querySelector('[data-chat-business]');
      const messages = [...demo.querySelectorAll('[data-chat-message]')];
      const stamp = demo.querySelector('[data-chat-stamp]');
      if (business) business.textContent = example.business;
      messages.forEach((message, index) => {
        message.textContent = example.messages[index] || '';
        message.hidden = !example.messages[index];
        if (animate && typeof message.animate === 'function') {
          message.animate([{ transform: 'translateY(9px)', opacity: .58 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 360, delay: index * 145, easing: 'ease-out', fill: 'backwards' });
        }
      });
      if (stamp) {
        stamp.textContent = example.stamp;
        if (animate && typeof stamp.animate === 'function') stamp.animate([{ transform: 'rotate(-2deg) scale(.92)', opacity: .65 }, { transform: 'rotate(-2deg) scale(1)', opacity: 1 }], { duration: 350, delay: 790, fill: 'backwards' });
      }
    };
    setChat(demo.dataset.chatKind, true);
    demo.querySelectorAll('[data-chat-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        demo.querySelectorAll('[data-chat-tab]').forEach((button) => button.setAttribute('aria-selected', String(button === tab)));
        setChat(tab.dataset.chatTab);
      });
    });
  });

  const parseBrazilianNumber = (value) => {
    let normalized = String(value || '').trim().replace(/[^\d,.-]/g, '');
    if (normalized.includes(',')) normalized = normalized.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(?:\.\d{3})+$/.test(normalized)) normalized = normalized.replace(/\./g, '');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  };
  const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const calculator = document.querySelector('#calculator-form');
  if (calculator) {
    const plans = [
      { key: 'basico', name: 'Básico', price: 97, students: 200, reminders: 500, campaigns: 50 },
      { key: 'intermediario', name: 'Intermediário', price: 197, students: 600, reminders: 1500, campaigns: 200 },
      { key: 'premium', name: 'Premium', price: 397, students: Infinity, reminders: 3000, campaigns: 500 }
    ];
    const fields = Object.fromEntries(['students', 'reminders', 'campaigns'].map((key) => [key, calculator.elements.namedItem(key)]));
    const planOutput = document.querySelector('#estimate-plan');
    const totalOutput = document.querySelector('#estimate-total');
    const breakdownOutput = document.querySelector('#estimate-breakdown');
    const updateEstimate = () => {
      const usage = Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, Math.ceil(parseBrazilianNumber(input.value))]));
      const eligible = plans.filter((plan) => usage.students <= plan.students);
      const candidates = (eligible.length ? eligible : [plans[2]]).map((plan) => {
        const remindersExcess = Math.max(0, usage.reminders - plan.reminders);
        const campaignsExcess = Math.max(0, usage.campaigns - plan.campaigns);
        const total = plan.price + remindersExcess * .07 + campaignsExcess * .45;
        return { ...plan, remindersExcess, campaignsExcess, total };
      }).sort((a, b) => a.total - b.total);
      const ideal = candidates[0];
      planOutput.textContent = ideal.name;
      totalOutput.innerHTML = `${money(ideal.total)}<span>/mês</span>`;
      const extras = [];
      if (ideal.remindersExcess) extras.push(`${ideal.remindersExcess} lembretes excedentes`);
      if (ideal.campaignsExcess) extras.push(`${ideal.campaignsExcess} campanhas excedentes`);
      breakdownOutput.textContent = extras.length ? `${money(ideal.price)} fixos · ${extras.join(' + ')}` : `${money(ideal.price)} fixos · sem excedentes`;
    };
    calculator.addEventListener('input', updateEstimate);
    updateEstimate();
  }

  document.querySelectorAll('[data-scroll-plans]').forEach((button) => button.addEventListener('click', () => {
    document.querySelector('#planos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  const revealItems = document.querySelectorAll('.journey-step,.solution-card,.day-card,.segment-card,.price-card,.faq-list details');
  if ('IntersectionObserver' in window && revealItems.length) {
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-on-view');
        observer.unobserve(entry.target);
      }
    }), { threshold: .08 });
    revealItems.forEach((item) => observer.observe(item));
  }

  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });

  const pilotForm = document.querySelector('#pilot-form');
  if (pilotForm) {
    // Configure this with the commercial WhatsApp number, country code included, digits only.
    const NUMERO_A_DEFINIR = '';
    const params = new URLSearchParams(window.location.search);
    const selectedPlan = params.get('plano');
    const planSelect = pilotForm.elements.namedItem('plan');
    if (['basico', 'intermediario', 'premium'].includes(selectedPlan)) planSelect.value = selectedPlan;
    const result = document.querySelector('#pilot-result');
    pilotForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(pilotForm);
      const segmentNames = { musculacao: 'Musculação', artes: 'Artes marciais', beach: 'Beach tennis' };
      const planNames = { basico: 'Básico', intermediario: 'Intermediário', premium: 'Premium' };
      const message = [
        'Oi! Quero conhecer o piloto grátis de 14 dias da VoltaFit.',
        '',
        `Meu nome: ${formData.get('name')}`,
        `Negócio: ${formData.get('business')}`,
        `Segmento: ${segmentNames[formData.get('segment')] || formData.get('segment')}`,
        `Alunos ativos aproximados: ${formData.get('students')}`,
        `Cidade: ${formData.get('city')}`,
        `Plano escolhido: ${planNames[formData.get('plan')] || formData.get('plan')}`
      ].join('\n');
      result.replaceChildren();
      const heading = document.createElement('strong');
      heading.textContent = NUMERO_A_DEFINIR ? 'Sua mensagem está pronta para o WhatsApp.' : 'Mensagem do piloto pronta.';
      result.append(heading);
      const preview = document.createElement('p');
      preview.className = 'pilot-message';
      preview.textContent = message;
      result.append(preview);
      if (NUMERO_A_DEFINIR) {
        const link = document.createElement('a');
        link.className = 'button';
        link.href = `https://wa.me/${NUMERO_A_DEFINIR}?text=${encodeURIComponent(message)}`;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Abrir WhatsApp com a mensagem';
        link.style.marginTop = '12px';
        result.append(link);
      } else {
        const note = document.createElement('small');
        note.textContent = 'O número comercial ainda não foi definido. A mensagem aparece aqui para você conferir; o link do WhatsApp será ativado quando o número for configurado.';
        note.style.display = 'block';
        note.style.marginTop = '10px';
        result.append(note);
      }
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();

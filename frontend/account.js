(() => {
  const api = (window.FACEMAGIC_API_URL || "").replace(/\/$/, "");
  const status = document.getElementById("accountStatus");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const dashboard = document.getElementById("accountDashboard");
  const accountPanel = document.getElementById("conta");
  const platformContent = document.getElementById("platformContent");
  const accessGate = document.getElementById("accessGate");
  const payPanel = document.getElementById("paymentOptions");
  const payInfo = document.getElementById("paymentInfo");

  // Botão acessível para mostrar/ocultar senha nos formulários de cadastro e login.
  [document.getElementById("loginPassword"), document.getElementById("registerPassword")].forEach(input => {
    if (!input || input.dataset.visibilityToggle === "ready") return;
    input.dataset.visibilityToggle = "ready";
    const wrapper = document.createElement("div");
    wrapper.className = "password-field";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "password-visibility-toggle";
    toggle.setAttribute("aria-label", "Mostrar senha");
    toggle.setAttribute("aria-pressed", "false");
    toggle.title = "Mostrar senha";
    const eyeOpen = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    const eyeClosed = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.2 0 2.3-.3 3.3-.7"/></svg>';
    toggle.innerHTML = eyeOpen;
    toggle.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.innerHTML = show ? eyeClosed : eyeOpen;
      toggle.setAttribute("aria-label", show ? "Ocultar senha" : "Mostrar senha");
      toggle.setAttribute("aria-pressed", String(show));
      toggle.title = show ? "Ocultar senha" : "Mostrar senha";
      input.focus();
    });
    wrapper.appendChild(toggle);
  });
  const pixButton = document.getElementById("payPix");
  const sumupButton = document.getElementById("paySumUp");
  function showForm(which) { loginForm.hidden = which !== "login"; registerForm.hidden = which !== "register"; }
  document.getElementById("accountToggle")?.addEventListener("click", () => { accountPanel.hidden = !accountPanel.hidden; if (!accountPanel.hidden) accountPanel.scrollIntoView({behavior:"smooth",block:"start"}); });
  document.getElementById("gateRegister")?.addEventListener("click", () => { accountPanel.hidden=false; showForm("register"); accountPanel.scrollIntoView({behavior:"smooth",block:"start"}); });
  document.getElementById("showRegister")?.addEventListener("click", () => showForm("register"));
  document.getElementById("showLogin")?.addEventListener("click", () => showForm("login"));
  function updateAccess(approved) { if (platformContent) platformContent.hidden = !approved; if (accessGate) accessGate.hidden = approved; }
  showForm("register");
  updateAccess(false);
  if (!loginForm || !registerForm) return;
  const tokenKey = "facemagic_session_token";
  const token = () => sessionStorage.getItem(tokenKey);
  const setStatus = (message, isError=false) => {
    status.textContent = message;
    status.style.borderColor = isError ? "#ef444466" : "";
    status.style.color = isError ? "#fca5a5" : "";
  };
  async function request(path, options={}) {
    if (!api) throw new Error("Não foi possível concluir agora. Tente novamente mais tarde.");
    const response = await fetch(api + path, {
      ...options,
      headers: {"Content-Type":"application/json", ...(token()?{"Authorization":"Bearer "+token()}:{}), ...(options.headers||{})}
    });
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(data.detail || "Não foi possível concluir a solicitação.");
    return data;
  }
  async function loadPaymentOptions() {
    const config = await request("/api/payments/config");
    const amount = Number(config.amount || 4000).toLocaleString("pt-BR", {style:"currency",currency:"BRL"});
    payInfo.textContent = "Compra da plataforma (pagamento único): " + amount + ". " +
      (config.pix_key ? "Chave Pix: " + config.pix_key : "Pix: dados de pagamento serão informados pelo responsável.");
    pixButton.disabled = !config.pix_key;
    pixButton.title = config.pix_key ? "Pagar com Pix" : "Pix ainda indisponível";
    sumupButton.disabled = !config.sumup_ready;
    const missingSumUp = [];
    if (config.sumup_token_configured === false) missingSumUp.push("chave de API");
    if (config.sumup_merchant_configured === false) missingSumUp.push("código do estabelecimento");
    if (config.sumup_amount_configured === false) missingSumUp.push("valor da compra");
    sumupButton.title = config.sumup_ready
      ? "Pagar com cartão pelo SumUp"
      : "SumUp pendente: " + (missingSumUp.length ? missingSumUp.join(", ") : "configuração incompleta");
    if (!config.sumup_ready && missingSumUp.length) {
      payInfo.textContent += " Cartão SumUp indisponível: falta configurar " + missingSumUp.join(" e ") + " no servidor.";
    }
  }
  async function loadAccount() {
    if (!token()) { dashboard.hidden = true; payPanel.hidden = true; return; }
    try {
      const me = await request("/api/me");
      document.getElementById("accountWelcome").textContent = "Olá, " + (me.user.display_name || "bem-vindo(a)") + "!";
      document.getElementById("accountEmail").textContent = me.user.email;
      dashboard.hidden = false;
      const approved = me.user.approval_status === "approved";
      const isAdmin = me.user.role === "admin";
      updateAccess(approved);
      document.getElementById("accountToggle").textContent = approved ? "Minha conta" : "Conta / Pagamento";
      payPanel.hidden = approved && !isAdmin;
      if (!approved || isAdmin) {
        try { await loadPaymentOptions(); }
        catch (paymentError) {
          payInfo.textContent = "Valor da plataforma: R$ 4.000,00 (pagamento único). As opções de pagamento serão carregadas em instantes.";
          pixButton.disabled = true;
          sumupButton.disabled = true;
        }
      }
      if (isAdmin) setStatus("Conta administrativa liberada. Você também pode visualizar e testar as formas de pagamento.");
      else if (approved) setStatus("Compra confirmada. Seu acesso à plataforma está liberado.");
      else setStatus("Cadastro recebido. Escolha Pix ou cartão para concluir a compra e liberar o acesso.");
    } catch (error) {
      sessionStorage.removeItem(tokenKey);
      dashboard.hidden = true;
      payPanel.hidden = true;
      updateAccess(false);
      setStatus("Não foi possível concluir agora. Confira os dados e tente novamente.", true);
    }
  }
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = loginForm.querySelector("button");
    button.disabled = true;
    try {
      const data = await request("/api/auth/login", {method:"POST", body:JSON.stringify({
        email:document.getElementById("loginEmail").value,
        password:document.getElementById("loginPassword").value
      })});
      sessionStorage.setItem(tokenKey, data.access_token);
      loginForm.reset();
      showForm(null);
      await loadAccount();
    } catch(error) { setStatus(error.message, true); }
    finally { button.disabled = false; }
  });
  registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    const button = registerForm.querySelector("button");
    button.disabled = true;
    try {
      const data = await request("/api/auth/register", {method:"POST", body:JSON.stringify({
        display_name:document.getElementById("registerName").value,
        email:document.getElementById("registerEmail").value,
        password:document.getElementById("registerPassword").value
      })});
      sessionStorage.setItem(tokenKey, data.access_token);
      registerForm.reset();
      showForm(null);
      await loadAccount();
    } catch(error) { setStatus(error.message, true); }
    finally { button.disabled = false; }
  });
  pixButton.addEventListener("click", async () => {
    const originalLabel = pixButton.textContent;
    pixButton.disabled = true;
    pixButton.textContent = "Carregando chave Pix…";
    try {
      const config = await request("/api/payments/config");
      if (!config.pix_key) throw new Error("A chave Pix ainda não está configurada no servidor.");
      const proof = document.getElementById("pixProofReference").value.trim();
      const result = await request("/api/payments/select", {method:"POST", body:JSON.stringify({method:"pix", proof_reference:proof || null})});
      let output = document.getElementById("manualPixInstructions");
      if (!output) {
        output = document.createElement("div");
        output.id = "manualPixInstructions";
        output.className = "notice";
        payPanel.appendChild(output);
      }
      output.replaceChildren();
      const heading = document.createElement("strong");
      heading.textContent = "Pague por Pix";
      const amount = document.createElement("p");
      amount.textContent = "Valor: " + Number(config.amount || 4000).toLocaleString("pt-BR", {style:"currency",currency:"BRL"});
      const instruction = document.createElement("p");
      instruction.textContent = "Copie a chave Pix abaixo, faça o pagamento no aplicativo do seu banco e depois envie o comprovante usando o campo acima.";
      const key = document.createElement("textarea");
      key.readOnly = true;
      key.value = config.pix_key;
      key.rows = 2;
      key.setAttribute("aria-label", "Chave Pix para pagamento");
      key.style.width = "100%";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "account-button secondary";
      copy.textContent = "Copiar chave Pix";
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(config.pix_key);
          copy.textContent = "Chave Pix copiada!";
        } catch (_) {
          key.focus();
          key.select();
          document.execCommand("copy");
          copy.textContent = "Chave Pix copiada!";
        }
      });
      const statusLine = document.createElement("p");
      statusLine.textContent = result.message || "Pix selecionado. Envie o comprovante para confirmação manual.";
      output.append(heading, amount, instruction, key, copy, statusLine);
      output.hidden = false;
      setStatus("Chave Pix exibida. Copie, pague e envie o comprovante para liberar o acesso.");
      output.scrollIntoView({behavior:"smooth",block:"nearest"});
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      pixButton.disabled = false;
      pixButton.textContent = originalLabel;
    }
  });
  sumupButton.addEventListener("click", async () => {
    try {
      setStatus("Abrindo pagamento seguro…");
      const result = await request("/api/payments/sumup/create", {method:"POST", body:"{}"});
      if (!result.checkout_url) throw new Error("Não foi possível abrir o pagamento.");
      window.location.assign(result.checkout_url);
    } catch (error) { setStatus(error.message, true); }
  });
  document.getElementById("logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem(tokenKey);
    dashboard.hidden = true;
    payPanel.hidden = true;
    updateAccess(false);
    document.getElementById("accountToggle").textContent = "Cadastrar / Entrar";
    accountPanel.hidden = true;
    setStatus("Você saiu da sua conta.");
  });
  setStatus("Entre ou cadastre-se para continuar.");
  loadAccount();
})();

import { useEffect, useRef, useState } from "react";
import {
  AppleLogo,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CaretDown,
  GooglePlayLogo,
  List,
  MapPin,
  PhoneCall,
  Plus,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { City } from "./City";
import { ActionLink } from "./ActionLink";
import { Networks } from "./Networks";
import { CookieChoice } from "./CookieChoice";
import { Phone } from "./Phone";
import { contact, faq, partners, services, stores } from "./content";

function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="INUNDE, início">
      <img src="/simbolo.png" alt="" />
      <img src="/inunde.png" alt="INUNDE" />
    </a>
  );
}

function Header({ openService }) {
  const [menu, setMenu] = useState(null);
  const header = useRef(null),
    toggle = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (event) => {
      if (event.key === "Escape") {
        setMenu(null);
        toggle.current?.focus();
      } else if (!header.current.contains(event.target)) setMenu(null);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [menu]);
  function show(e, key) {
    toggle.current = e.currentTarget;
    setMenu(menu === key ? null : key);
  }
  const serviceItems = services.map((service) => (
    <button
      key={service.name}
      className="pill"
      onClick={() => {
        if (menu === "mobile") toggle.current.focus();
        setMenu(null);
        openService(service);
      }}
      aria-haspopup="dialog"
    >
      {service.name}
    </button>
  ));
  const about = (
    <>
      <a href="#servicos">Serviços</a>
      <a href="#parceiros">Quero ser parceiro</a>
      <a href="#ajuda">Perguntas frequentes</a>
      <a href={contact.phone}>Contactar a equipa</a>
    </>
  );
  return (
    <header
      ref={header}
      className="bar"
      onClick={(e) => {
        if (e.target.closest("a")) setMenu(null);
      }}
    >
      <div className="nav-shell">
        <Brand />
        <nav className="nav-services" aria-label="Menu principal">
          {serviceItems}
          <div className="about">
            <button
              type="button"
              className="pill"
              aria-controls="sobre"
              aria-expanded={menu === "about"}
              onClick={(e) => show(e, "about")}
            >
              Sobre <CaretDown weight="bold" />
            </button>
            <div className="dropdown" id="sobre" hidden={menu !== "about"}>
              {about}
            </div>
          </div>
        </nav>
        <div className="tools">
          <span className="place">
            <MapPin weight="fill" />
            Bissau
          </span>
          <a className="pill help" href="#ajuda">
            Ajuda
          </a>
          <ActionLink
            className="pill primary download-link"
            href="#descarregar"
          >
            <span>Descarregar a app</span>
            <span>Obter a app</span>
            <ArrowDown weight="bold" />
          </ActionLink>
          <button
            className="mobile-toggle"
            aria-label={menu === "mobile" ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menu === "mobile"}
            aria-controls="mobile-nav"
            onClick={(e) => show(e, "mobile")}
          >
            {menu === "mobile" ? <X /> : <List />}
          </button>
        </div>
        <nav
          id="mobile-nav"
          aria-label="Menu do telemóvel"
          className="dropdown"
          hidden={menu !== "mobile"}
        >
          {serviceItems}
          {about}
        </nav>
      </div>
    </header>
  );
}

function Logos() {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const belt = useRef(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width:901px)");
    const phone = document.querySelector(".phone-holder");
    const change = () => setReduced(motion.matches);
    // A faixa continua a deslizar apenas na área livre quando chega à altura do telefone.
    let frame;
    function update() {
      frame = null;
      const strip = belt.current;
      if (!strip || !phone) return;
      const boundary = phone.getBoundingClientRect().bottom;
      const distance = strip.getBoundingClientRect().top - boundary;
      const ratio = Math.max(0, Math.min(1, 1 - distance / 46));
      const cut = desktop.matches && !motion.matches ? ratio * 32 : 0;
      strip.style.setProperty("--blocked", cut + "%");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    motion.addEventListener("change", change);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", change);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduced]);
  const row = (
    <span className="brands" aria-hidden="true">
      {partners.map(([id, name]) => (
        <img key={id} src={"/parceiros/" + id + ".png"} alt={name} />
      ))}
    </span>
  );
  return (
    <div
      className="marquee"
      role="group"
      aria-label="Lojas e restaurantes parceiros"
    >
      {reduced ? (
        <div
          className="logo-belt"
          ref={belt}
          tabIndex={0}
          aria-label="Logótipos dos parceiros"
        >
          {row}
        </div>
      ) : (
        <button
          type="button"
          ref={belt}
          className="logo-belt"
          aria-label={
            paused
              ? "Retomar movimento dos logótipos"
              : "Pausar movimento dos logótipos"
          }
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {row}
          {row}
        </button>
      )}
      <span className="sr-only">
        {partners.map(([, name]) => name).join(", ")}
      </span>
    </div>
  );
}

function PartnerInfo() {
  return (
    <section
      id="parceiros"
      className="side-section partner"
      aria-labelledby="partner-title"
    >
      <img
        className="team"
        loading="lazy"
        src="/equipa.webp"
        alt="A equipa da INUNDE com as motas de entrega em Bissau"
      />
      <h2 id="partner-title">Queres ser parceiro?</h2>
      <p>
        Tens um restaurante ou uma loja em Bissau?
        <br />
        Fala connosco para saber como entrar na INUNDE.
      </p>
      <div className="contact">
        <ActionLink className="pill primary call" href={contact.phone}>
          Ligar agora <PhoneCall weight="bold" />
        </ActionLink>
        <a
          className="pill whatsapp"
          href={contact.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={"Falar com a equipa pelo WhatsApp, " + contact.label}
        >
          <WhatsappLogo size={24} weight="fill" aria-hidden="true" />
          WhatsApp
        </a>
        <a className="phone-number" href={contact.phone}>
          {contact.label}
        </a>
      </div>
      <div id="ajuda" className="faq">
        <h3>Perguntas frequentes</h3>
        {faq.map(([question, answer]) => (
          <details key={question} name="faq">
            <summary>
              {question}
              <Plus />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Download() {
  return (
    <section
      id="descarregar"
      className="side-section download"
      aria-labelledby="download-title"
    >
      <h2 id="download-title">Descarrega a INUNDE</h2>
      <p className="desktop-copy">
        Aponta a câmara do telemóvel para o código QR
        <br />
        da tua loja de aplicações.
      </p>
      <p className="mobile-copy">Escolhe a loja do teu telemóvel.</p>
      <div className="stores">
        {stores.map(({ id, label, platform, url }, i) => {
          const Icon = i === 0 ? GooglePlayLogo : AppleLogo;
          return (
            <ActionLink
              key={id}
              className="store"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                "Descarregar a INUNDE " +
                (i === 0 ? "no " : "na ") +
                label +
                " para " +
                platform
              }
            >
              <img
                src={"/qr/" + id + ".png"}
                alt={"Código QR para " + label}
                loading="lazy"
              />
              <div>
                <Icon weight="fill" className="platform" />
                <span>
                  {label}
                  <small>{platform}</small>
                </span>
                <ArrowUpRight weight="bold" />
              </div>
            </ActionLink>
          );
        })}
      </div>
    </section>
  );
}

function Details({ service, onDismiss }) {
  const dialog = useRef(null);
  useEffect(() => {
    const box = dialog.current;
    const previous = document.activeElement;
    box.showModal();
    return () => {
      box.close();
      previous?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="service-dialog"
      aria-labelledby="service-name"
      onCancel={onDismiss}
      onClick={(e) => {
        if (e.target === dialog.current) onDismiss();
      }}
    >
      <article>
        <button className="close" onClick={onDismiss} aria-label="Fechar">
          <X weight="bold" />
        </button>
        <img
          className={"service-photo " + service.name}
          src={"/servicos/" + service.image + ".webp"}
          alt={service.alt}
        />
        <div className="dialog-content">
          <strong>{service.name}</strong>
          <h2 id="service-name">{service.title}</h2>
          <p>{service.description}</p>
          <ActionLink
            className="pill primary"
            href="#descarregar"
            onClick={onDismiss}
          >
            Descarregar a app <ArrowDown weight="bold" />
          </ActionLink>
        </div>
      </article>
    </dialog>
  );
}

export function App() {
  const [service, setService] = useState(null);
  return (
    <div id="inicio">
      <a href="#servicos" className="skip">
        Saltar para os serviços
      </a>
      <Header openService={setService} />
      <main className="story">
        <City openService={setService} />
        <Phone />
        <Logos />
        <PartnerInfo />
        <Download />
      </main>
      <footer>
        <div className="footer-main">
          <Brand />
          <nav aria-label="Rodapé">
            <a href="#servicos">Serviços</a>
            <a href="#parceiros">Parceiros</a>
            <a href="#ajuda">Ajuda</a>
          </nav>
          <Networks />
          <a href="#inicio" className="back-top">
            Voltar ao início <ArrowUp weight="bold" />
          </a>
        </div>
        <div className="footer-info">
          <span>
            © {new Date().getFullYear()} INUNDE SARL · Bissau, Guiné-Bissau
          </span>
          <nav aria-label="Informações do site">
            <a href="/privacidade/">Privacidade</a>
            <a href="/acessibilidade/">Acessibilidade</a>
            <a href="/termos/">Termos de utilização</a>
            <CookieChoice />
          </nav>
        </div>
      </footer>
      {service && (
        <Details service={service} onDismiss={() => setService(null)} />
      )}
    </div>
  );
}

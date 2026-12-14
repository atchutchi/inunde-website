import {
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  TiktokLogo,
  YoutubeLogo,
} from "@phosphor-icons/react";
import { networks } from "./content";

const marks = {
  Facebook: FacebookLogo,
  Instagram: InstagramLogo,
  TikTok: TiktokLogo,
  YouTube: YoutubeLogo,
  LinkedIn: LinkedinLogo,
};

export function Networks() {
  return (
    <nav aria-label="Redes sociais" className="networks">
      {Object.entries(networks)
        .filter(([, url]) => url)
        .map(([name, url]) => {
          const Logo = marks[name];
          return (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"INUNDE no " + name}
              title={name}
            >
              <Logo
                size={25}
                weight={name === "Instagram" ? "bold" : "fill"}
                aria-hidden="true"
              />
            </a>
          );
        })}
    </nav>
  );
}

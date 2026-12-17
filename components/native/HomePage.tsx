import type { NativeRouteProps } from "./registry";
import { Section, Faq } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { CreateCardTool } from "./CreateCardTool";
import { CopyBody } from "./CopyBody";
import "../custom-design/paper.css";
export default function HomePage({ content, config }: NativeRouteProps) {
  const s = uiStringsFor(config.language);
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="ac">
        <CreateCardTool s={s} heading={content.h1} />
        <section className="moments">
          <h2>One card, so many voices.</h2>
          <p>Sample messages for a Friday farewell</p>
          <div className="board">
            {[
              "You made Mondays feel like Fridays. I’ll miss our coffee walks! — Mia",
              "Save us a seat in London! — Eli",
              "Thanks for believing in me on day one. — Jules",
              "Go make some magic. We’re cheering for you! — Leo",
            ].map((t) => (
              <div key={t}>{t}</div>
            ))}
          </div>
        </section>
        <section className="steps">
          <h2>How it works</h2>
          <div>
            {[
              "Choose a cover",
              "Share the signing link",
              "Send the finished card",
            ].map((t, i) => (
              <a key={t} href={i === 0 ? "#tool" : "#guide"}>
                <b>0{i + 1}</b>
                {t}
              </a>
            ))}
          </div>
        </section>
        <div className="home-reading" id="guide">
          {content.sections.map((section) => (
            <Section
              key={section.id}
              id={section.id === "tool" ? "planning" : section.id}
              title={section.title}
            >
              <CopyBody text={section.body} />
              {section.steps?.map((item, i) => (
                <div className="copy-step" key={i}>
                  <h3>{item.title}</h3>
                  <CopyBody text={item.body} />
                </div>
              ))}
              {section.items?.map((item, i) => (
                <div className="copy-step" key={i}>
                  {typeof item === "string" ? (
                    <CopyBody text={item} />
                  ) : (
                    <>
                      <h3>{item.title}</h3>
                      <CopyBody text={item.body} />
                    </>
                  )}
                </div>
              ))}
            </Section>
          ))}
        </div>
        {content.faq?.length ? (
          <Section title={s.faqTitle}>
            <Faq items={content.faq} />
          </Section>
        ) : null}
        <div className="closing-link ss-lines">
          <a href="#tool">{s.create}</a>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

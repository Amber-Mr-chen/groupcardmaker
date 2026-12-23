import type { NativeRouteProps } from "./registry";
import { Faq } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import "./plans13.css";
export default function PricingPage({ content, config }: NativeRouteProps) {
  const table = content.sections.find((s) => s.id === "comparison")?.table;
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="plans13">
        <h1>{content.h1}</h1>
        <p>{content.heroText}</p>
        <div className="tiers13">
          {["Online card", "Keepsake"].map((name, i) => (
            <article key={name}>
              <img
                src={`/ac/studio-${i ? 7 : 0}.webp`}
                width="81"
                height="108"
                alt=""
              />
              <h2>{name}</h2>
              <strong>{i ? "$1.99" : "$0"}</strong>
              <p>
                {i
                  ? "Proposed per book · Free during testing"
                  : "No account or payment needed"}
              </p>
              <ul>
                {(i
                  ? [
                      "12 designs and personal photos",
                      "Your published notes, ready to reorder",
                      "Try a PDF book and PNG poster locally",
                    ]
                  : [
                      "Unlimited new cards and signatures",
                      "3 illustrated covers",
                      "Invite, review and share by link",
                    ]
                ).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <a href={i ? "/keepsake/" : "/#tool"}>
                {i ? "Try the free book demo" : "Create a free card"} →
              </a>
            </article>
          ))}
        </div>
        <p>
          No checkout or subscription. The proposed USD price is for feedback
          only. To use your own notes, publish your card and select “Make a
          keepsake” on your private management page. Download before closing the
          editor. Photos and edits stay in memory.
        </p>
        <p>
          For longer cards that won’t fit on one poster, download the full PDF
          book.
        </p>
        {table && (
          <table>
            <caption>{table.caption}</caption>
            <thead>
              <tr>
                {table.columns.map((x) => (
                  <th key={x} scope="col">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r) => (
                <tr key={r.cells[0]}>
                  {r.cells.map((x, i) =>
                    i ? (
                      <td key={i}>{x}</td>
                    ) : (
                      <th key={i} scope="row">
                        {x}
                      </th>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <h2>Questions about pricing</h2>
        {content.faq && <Faq items={content.faq} />}
      </main>
      <SiteFooter config={config} />
    </>
  );
}

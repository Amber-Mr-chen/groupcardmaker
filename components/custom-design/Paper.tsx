const styles = ["warm", "sage", "navy"];
export function Paper({ name, cover }: { name: string; cover: string }) {
  return (
    <div className="scene">
      <div className="desk">
        <div className="envelope" />
        <div className={"letter " + cover}>
          <span>For</span>
          <strong
            className={
              name.length > 36 ? "long" : name.length > 12 ? "medium" : ""
            }
            dir="auto"
          >
            {name || "Sarah"}
          </strong>
          <i>With love, from all of us</i>♥
        </div>
        <div className="memo">
          So lucky to know you!
          <br />— Mia
        </div>
        <div className="memo second">
          Here’s to you! ♡<br />— Leo
        </div>
        <small>
          {name ? "Cover preview · Sample notes" : "Sample card · Sarah"}
        </small>
      </div>
    </div>
  );
}
export function Covers({
  gallery,
  current,
  choose,
  locked,
}: {
  gallery?: boolean;
  current: string;
  choose: (v: string) => void;
  locked: boolean;
}) {
  return (
    <div className={gallery ? "shelf" : "picker"}>
      {gallery && (
        <>
          <small>THE CARD COLLECTION</small>
          <h2>Choose your cover</h2>
        </>
      )}
      <div className="choices">
        {styles.map((c, i) => (
          <button
            type="button"
            key={c}
            aria-pressed={current === c}
            disabled={locked}
            onClick={() => {
              choose(c);
              if (gallery) document.getElementById("recipient")?.focus();
            }}
          >
            <span className={c} aria-hidden="true">
              {gallery ? ["With love", "From us all", "For you"][i] : "♥"}
            </span>
            {c[0].toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}

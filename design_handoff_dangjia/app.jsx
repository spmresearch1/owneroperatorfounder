/* global React, ReactDOM, TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakToggle, TweakSlider */
const { useState, useMemo, useEffect } = React;

// ---------- Data ----------
// Founder-led / owner-operator public companies. role: F=founder, O=owner-operator (significant stake), L=long-tenure operator
// stake = insider ownership %, tenure = years at helm, conv = founder/owner conviction score (0-100, qualitative)
const COMPANIES = [
  { tk: "META",  name: "Meta Platforms",        leader: "Mark Zuckerberg",  role: "F", since: 2004, stake: 13.5, tenure: 22, mcap: 1280, r5y: 162, ytd: 41.2,  conv: 96, sector: "Internet" },
  { tk: "TSLA",  name: "Tesla",                 leader: "Elon Musk",        role: "F", since: 2008, stake: 13.0, tenure: 18, mcap: 565,  r5y: 612, ytd: -29.1, conv: 98, sector: "Automotive" },
  { tk: "NVDA",  name: "NVIDIA",                leader: "Jensen Huang",     role: "F", since: 1993, stake: 3.5,  tenure: 33, mcap: 2310, r5y: 1840,ytd: 78.4,  conv: 99, sector: "Semis" },
  { tk: "AMZN",  name: "Amazon",                leader: "Andy Jassy",       role: "L", since: 2021, stake: 0.1,  tenure: 5,  mcap: 1920, r5y: 86,  ytd: 18.4,  conv: 64, sector: "Internet" },
  { tk: "BRK.B", name: "Berkshire Hathaway",    leader: "Warren Buffett",   role: "O", since: 1965, stake: 38.4, tenure: 61, mcap: 890,  r5y: 84,  ytd: 13.2,  conv: 99, sector: "Holding" },
  { tk: "DELL",  name: "Dell Technologies",     leader: "Michael Dell",     role: "F", since: 1984, stake: 47.2, tenure: 42, mcap: 88,   r5y: 412, ytd: 34.6,  conv: 95, sector: "Hardware" },
  { tk: "ORCL",  name: "Oracle",                leader: "Larry Ellison",    role: "F", since: 1977, stake: 42.0, tenure: 49, mcap: 384,  r5y: 178, ytd: 21.4,  conv: 92, sector: "Software" },
  { tk: "PLTR",  name: "Palantir",              leader: "Alex Karp",        role: "F", since: 2003, stake: 6.4,  tenure: 23, mcap: 47,   r5y: 184, ytd: 21.6,  conv: 88, sector: "Software" },
  { tk: "SHOP",  name: "Shopify",               leader: "Tobi Lütke",       role: "F", since: 2006, stake: 6.7,  tenure: 20, mcap: 91,   r5y: 124, ytd: 4.2,   conv: 91, sector: "Internet" },
  { tk: "MELI",  name: "MercadoLibre",          leader: "Marcos Galperin",  role: "F", since: 1999, stake: 8.4,  tenure: 27, mcap: 78,   r5y: 218, ytd: 16.7,  conv: 94, sector: "Internet" },
  { tk: "SE",    name: "Sea Limited",           leader: "Forrest Li",       role: "F", since: 2009, stake: 22.3, tenure: 17, mcap: 38,   r5y: 41,  ytd: 22.8,  conv: 86, sector: "Internet" },
  { tk: "BABA",  name: "Alibaba",               leader: "Joseph Tsai",      role: "F", since: 1999, stake: 1.2,  tenure: 27, mcap: 198,  r5y: -41, ytd: 8.4,   conv: 78, sector: "Internet" },
  { tk: "PDD",   name: "PDD Holdings",          leader: "Lei Chen",         role: "L", since: 2020, stake: 0.4,  tenure: 6,  mcap: 158,  r5y: 312, ytd: -12.4, conv: 71, sector: "Internet" },
  { tk: "SQ",    name: "Block",                 leader: "Jack Dorsey",      role: "F", since: 2009, stake: 9.4,  tenure: 17, mcap: 42,   r5y: -22, ytd: 8.1,   conv: 84, sector: "Fintech" },
  { tk: "COST",  name: "Costco",                leader: "Ron Vachris",      role: "L", since: 2024, stake: 0.0,  tenure: 2,  mcap: 388,  r5y: 168, ytd: 12.6,  conv: 70, sector: "Retail" },
  { tk: "RACE",  name: "Ferrari",               leader: "Benedetto Vigna",  role: "L", since: 2021, stake: 0.0,  tenure: 5,  mcap: 84,   r5y: 142, ytd: 18.4,  conv: 76, sector: "Automotive" },
  { tk: "LULU",  name: "Lululemon",             leader: "Calvin McDonald",  role: "L", since: 2018, stake: 0.0,  tenure: 8,  mcap: 38,   r5y: 22,  ytd: -38.4, conv: 58, sector: "Retail" },
  { tk: "NFLX",  name: "Netflix",               leader: "Ted Sarandos",     role: "L", since: 2020, stake: 0.4,  tenure: 6,  mcap: 268,  r5y: 38,  ytd: 14.7,  conv: 72, sector: "Media" },
  { tk: "ABNB",  name: "Airbnb",                leader: "Brian Chesky",     role: "F", since: 2008, stake: 11.8, tenure: 18, mcap: 98,   r5y: 18,  ytd: -8.2,  conv: 89, sector: "Internet" },
  { tk: "DASH",  name: "DoorDash",              leader: "Tony Xu",          role: "F", since: 2013, stake: 6.1,  tenure: 13, mcap: 61,   r5y: 84,  ytd: 22.4,  conv: 87, sector: "Internet" },
  { tk: "SPOT",  name: "Spotify",               leader: "Daniel Ek",        role: "F", since: 2006, stake: 17.4, tenure: 20, mcap: 71,   r5y: 71,  ytd: 31.4,  conv: 90, sector: "Media" },
  { tk: "PYPL",  name: "PayPal",                leader: "Alex Chriss",      role: "L", since: 2023, stake: 0.0,  tenure: 3,  mcap: 64,   r5y: -42, ytd: -2.1,  conv: 52, sector: "Fintech" },
  { tk: "RIVN",  name: "Rivian",                leader: "RJ Scaringe",      role: "F", since: 2009, stake: 1.4,  tenure: 17, mcap: 11,   r5y: -78, ytd: -54.1, conv: 81, sector: "Automotive" },
  { tk: "DUOL",  name: "Duolingo",              leader: "Luis von Ahn",     role: "F", since: 2011, stake: 7.8,  tenure: 15, mcap: 9,    r5y: 142, ytd: 24.8,  conv: 92, sector: "Software" },
  { tk: "RBLX",  name: "Roblox",                leader: "David Baszucki",   role: "F", since: 2004, stake: 12.4, tenure: 22, mcap: 24,   r5y: 22,  ytd: -19.6, conv: 88, sector: "Internet" },
  { tk: "HOOD",  name: "Robinhood",             leader: "Vlad Tenev",       role: "F", since: 2013, stake: 7.1,  tenure: 13, mcap: 18,   r5y: -38, ytd: 41.2,  conv: 79, sector: "Fintech" },
  { tk: "TTWO",  name: "Take-Two Interactive",  leader: "Strauss Zelnick",  role: "L", since: 2007, stake: 0.6,  tenure: 19, mcap: 28,   r5y: 18,  ytd: 11.4,  conv: 74, sector: "Media" },
  { tk: "WSM",   name: "Williams-Sonoma",       leader: "Laura Alber",      role: "L", since: 2010, stake: 0.4,  tenure: 16, mcap: 17,   r5y: 168, ytd: 14.2,  conv: 73, sector: "Retail" },
  { tk: "CPRT",  name: "Copart",                leader: "Jeff Liaw",        role: "L", since: 2024, stake: 0.0,  tenure: 2,  mcap: 51,   r5y: 142, ytd: 8.7,   conv: 68, sector: "Industrial" },
  { tk: "FERG",  name: "Ferguson",              leader: "Kevin Murphy",     role: "L", since: 2022, stake: 0.0,  tenure: 4,  mcap: 38,   r5y: 158, ytd: 18.4,  conv: 62, sector: "Industrial" },
  { tk: "MTCH",  name: "Match Group",           leader: "Bernard Kim",      role: "L", since: 2022, stake: 0.0,  tenure: 4,  mcap: 9,    r5y: -52, ytd: -18.7, conv: 54, sector: "Internet" },
  { tk: "CRWD",  name: "CrowdStrike",           leader: "George Kurtz",     role: "F", since: 2011, stake: 4.2,  tenure: 15, mcap: 71,   r5y: 312, ytd: -8.1,  conv: 91, sector: "Software" },
  { tk: "ZS",    name: "Zscaler",               leader: "Jay Chaudhry",     role: "F", since: 2007, stake: 24.1, tenure: 19, mcap: 28,   r5y: 178, ytd: 11.4,  conv: 93, sector: "Software" },
  { tk: "DDOG",  name: "Datadog",               leader: "Olivier Pomel",    role: "F", since: 2010, stake: 4.4,  tenure: 16, mcap: 42,   r5y: 124, ytd: 4.6,   conv: 90, sector: "Software" },
  { tk: "MDB",   name: "MongoDB",               leader: "Dev Ittycheria",   role: "L", since: 2014, stake: 0.4,  tenure: 12, mcap: 18,   r5y: 64,  ytd: -22.4, conv: 71, sector: "Software" },
  { tk: "SNOW",  name: "Snowflake",             leader: "Sridhar Ramaswamy",role: "L", since: 2024, stake: 0.0,  tenure: 2,  mcap: 51,   r5y: -12, ytd: -8.4,  conv: 58, sector: "Software" },
];

const UNIVERSE_SIZE = 312;

const ROLE_LABEL = {
  F: { en: "Founder",        zh: "创始人" },
  O: { en: "Owner-Operator", zh: "持股经营" },
  L: { en: "Long-Tenure CEO",zh: "长任执行" },
};

// ---------- Helpers ----------
const fmtPct = (n) => {
  if (n === null || n === undefined) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(1)}%`;
};
const fmtCap = (b) => b >= 1000 ? `$${(b/1000).toFixed(2)}T` : `$${b.toFixed(0)}B`;
const fmtPctTight = (n) => `${n.toFixed(1)}%`;

// ---------- Components ----------
function MagnitudeBar({ value, max }) {
  const pct = Math.min(Math.abs(value) / max, 1) * 100;
  const isNeg = value < 0;
  return (
    <div className="bar-row">
      <div className="bar-val">{fmtPct(value)}</div>
      <div className="bar-track">
        <div className="bar-zero" style={{ left: "50%" }} />
        <div
          className={`bar-fill ${isNeg ? "neg" : ""}`}
          style={{
            left: isNeg ? `calc(50% - ${pct/2}%)` : "50%",
            width: `${pct/2}%`,
          }}
        />
      </div>
    </div>
  );
}

function StakeBar({ value }) {
  const pct = Math.min(value / 50, 1) * 100;
  return (
    <div className="bar-row">
      <div className="bar-val">{fmtPctTight(value)}</div>
      <div className="bar-track" style={{height:"2px"}}>
        <div className="bar-fill" style={{ left: 0, width: `${pct}%`, background: "var(--accent)" }} />
      </div>
    </div>
  );
}

function Topbar({ section }) {
  return (
    <div className="topbar">
      <div className="mark">
        当家
        <span className="small">— Dāngjiā · A dossier of founder‑led companies</span>
      </div>
      <nav>
        <a className={section==="01"?"active":""}>01. STATEMENT</a>
        <a className={section==="02"?"active":""}>02. FILTER</a>
        <a className={section==="03"?"active":""}>03. SUMMARY</a>
        <a className={section==="04"?"active":""}>04. ROSTER</a>
      </nav>
      <div className="meta">
        <span className="live"></span>
        REV. 04 · {new Date().toLocaleDateString("en-US",{year:"numeric",month:"short",day:"2-digit"}).toUpperCase()}
      </div>
    </div>
  );
}

function Hero({ stats }) {
  return (
    <section className="hero" data-screen-label="01 Statement">
      <div className="section-num"><span className="dot">●</span>01 ／ STATEMENT</div>
      <h1>
        当家。<br/>
        Companies still steered by the<br/>
        <span className="accent">people who built them.</span>
      </h1>

      <div className="lede-row">
        <div className="lede-cell">
          <div className="lbl">UNIVERSE</div>
          <div className="val">{UNIVERSE_SIZE.toLocaleString()}<span className="unit"> companies</span></div>
          <div className="delta">global listings · founder‑proximate</div>
        </div>
        <div className="lede-cell">
          <div className="lbl">ON THE ROSTER</div>
          <div className="val">{stats.selected}<span className="unit">/{UNIVERSE_SIZE}</span></div>
          <div className="delta">{((stats.selected/UNIVERSE_SIZE)*100).toFixed(1)}% of universe</div>
        </div>
        <div className="lede-cell">
          <div className="lbl">VINTAGE</div>
          <div className="val">5Y<span className="unit"> + ytd</span></div>
          <div className="delta">trailing · close‑to‑close</div>
        </div>
      </div>

      <div className="edge-num">第一節 ・ SECTION ZERO ONE</div>
    </section>
  );
}

function Filter({ roleFilter, setRoleFilter, sectorFilter, setSectorFilter, query, setQuery, minStake, setMinStake, onLoad, sectors }) {
  const roleOpts = [
    { id: "all",  name: "Every helm",         zh: "全部",     count: "no filter" },
    { id: "F",    name: "Founder-led",        zh: "创始人主导",count: "F" },
    { id: "O",    name: "Owner-operator",    zh: "持股经营",  count: "O" },
    { id: "L",    name: "Long-tenure steward", zh: "长任执行",count: "L" },
  ];

  return (
    <section className="section" data-screen-label="02 Filter">
      <div className="section-head">
        <div className="left">
          <div className="num"><span className="dot">●</span>02 ／ FILTER</div>
          <div className="kicker">CRITERIA<br/>条件</div>
        </div>
        <div>
          <h2>选材的尺度。<br/>By what measure we choose.</h2>
        </div>
      </div>

      <div className="controls">
        <div></div>
        <div>
          <div className="ctrl-pad">
            <div className="ctrl-group">
              <div className="lbl">HELM TYPE</div>
              <div className="radio-list">
                {roleOpts.map(o => (
                  <div
                    key={o.id}
                    className={`radio-row ${roleFilter===o.id?"on":""}`}
                    onClick={() => setRoleFilter(o.id)}
                  >
                    <div className="dot"></div>
                    <div>
                      <div className="name">{o.name}</div>
                      <div style={{fontFamily:'"Noto Serif SC", serif', fontSize:12, color:"var(--ink-dim)", marginTop:2}}>{o.zh}</div>
                    </div>
                    <div className="count">{o.count}</div>
                  </div>
                ))}
              </div>

              <div style={{marginTop:32}}>
                <div className="lbl">MIN. INSIDER STAKE</div>
                <div style={{display:"flex", alignItems:"center", gap:16, marginTop:18}}>
                  <input
                    type="range" min="0" max="50" step="0.5"
                    value={minStake}
                    onChange={(e)=>setMinStake(parseFloat(e.target.value))}
                    style={{flex:1, accentColor:"var(--accent)"}}
                  />
                  <div style={{fontFamily:"JetBrains Mono", fontSize:13, color:"var(--ink)", minWidth:60, textAlign:"right"}}>≥ {minStake.toFixed(1)}%</div>
                </div>
              </div>
            </div>

            <div className="ctrl-group">
              <div className="lbl">SECTOR</div>
              <div style={{display:"flex", flexWrap:"wrap", gap:8, marginBottom:32}}>
                {["all", ...sectors].map(s => (
                  <div
                    key={s}
                    onClick={()=>setSectorFilter(s)}
                    style={{
                      padding:"8px 14px",
                      border:"1px solid " + (sectorFilter===s ? "var(--accent)" : "var(--rule-strong)"),
                      color: sectorFilter===s ? "var(--accent)" : "var(--ink-dim)",
                      fontFamily:"Inter", fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase",
                      cursor:"pointer", transition:"all .2s ease",
                      background: sectorFilter===s ? "rgba(200,85,61,0.05)" : "transparent",
                    }}
                  >
                    {s === "all" ? "all sectors" : s}
                  </div>
                ))}
              </div>

              <div className="lbl">NAME OR TICKER</div>
              <div className="field">
                <input
                  type="text"
                  placeholder="e.g. Huang, Buffett, NVDA…"
                  value={query}
                  onChange={(e)=>setQuery(e.target.value)}
                />
              </div>

              <div style={{marginTop:36, display:"flex", gap:16, flexWrap:"wrap"}}>
                <button className="btn primary" onClick={onLoad}>
                  Open Roster <span className="arrow">→</span>
                </button>
                <button className="btn" onClick={()=>{setQuery(""); setRoleFilter("all"); setSectorFilter("all"); setMinStake(0);}}>
                  Reset <span className="arrow">×</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Sparkline({ seed }) {
  const n = 24;
  const bars = useMemo(() => {
    const arr = [];
    let s = seed;
    for (let i=0;i<n;i++) {
      s = (s*9301+49297)%233280;
      arr.push(0.3 + (s/233280)*0.7);
    }
    return arr;
  }, [seed]);
  return (
    <div className="spark">
      {bars.map((h,i)=> <span key={i} style={{height: `${h*100}%`}} />)}
    </div>
  );
}

function Summary({ rows }) {
  const founders = rows.filter(r => r.role === "F").length;
  const avgTenure = rows.reduce((a,r)=>a+r.tenure,0)/(rows.length||1);
  const avgStake = rows.reduce((a,r)=>a+r.stake,0)/(rows.length||1);
  const longest = rows.reduce((a,r)=> r.tenure > (a?.tenure ?? -Infinity) ? r : a, null);

  return (
    <section className="section" data-screen-label="03 Summary">
      <div className="section-head">
        <div className="left">
          <div className="num"><span className="dot">●</span>03 ／ SUMMARY</div>
          <div className="kicker">PROFILE<br/>概况</div>
        </div>
        <div>
          <h2>名册的<span style={{color:"var(--accent)", fontStyle:"italic", fontWeight:400}}>侧影</span>。<br/>The roster, in profile.</h2>
        </div>
      </div>

      <div className="summary-grid">
        <div className="sum-cell">
          <div className="num-tag">— 03·01</div>
          <div className="label">Founder-Led</div>
          <div className="big">{founders}<span className="unit">/{rows.length || 0}</span></div>
          <div className="foot">{rows.length ? ((founders/rows.length)*100).toFixed(0) : 0}% of selected · still run by the people who started them</div>
          <Sparkline seed={founders*113+7} />
        </div>
        <div className="sum-cell">
          <div className="num-tag">— 03·02</div>
          <div className="label">Avg. Tenure at Helm</div>
          <div className="big">{avgTenure.toFixed(1)}<span className="unit"> yrs</span></div>
          <div className="foot">Time the current steward has been in the seat</div>
          <Sparkline seed={Math.floor(avgTenure*100)+912} />
        </div>
        <div className="sum-cell">
          <div className="num-tag">— 03·03</div>
          <div className="label">Longest at the Wheel</div>
          <div className="big accent">{longest?.leader?.split(" ").slice(-1)[0] || "—"}</div>
          <div className="foot">{longest ? `${longest.tk} · ${longest.tenure} years · since ${longest.since}` : "no rows"}</div>
          <Sparkline seed={(longest?.tk?.charCodeAt(0) || 64) * 137} />
        </div>
        <div className="sum-cell">
          <div className="num-tag">— 03·04</div>
          <div className="label">Avg. Insider Stake</div>
          <div className="big">{avgStake.toFixed(1)}<span className="unit">%</span></div>
          <div className="foot">Skin in the game, weighted equally across the roster</div>
          <Sparkline seed={Math.floor(avgStake*100)+311} />
        </div>
      </div>
    </section>
  );
}

function Roster({ rows, sortKey, sortAsc, setSort, search, setSearch }) {
  const max5y = Math.max(...rows.map(r=>Math.abs(r.r5y)), 100);
  const maxYtd = Math.max(...rows.map(r=>Math.abs(r.ytd)), 100);

  const cols = [
    { k: "idx",     label: "№"},
    { k: "tk",      label: "Ticker"},
    { k: "leader",  label: "At the Helm"},
    { k: "role",    label: "Type"},
    { k: "tenure",  label: "Tenure"},
    { k: "stake",   label: "Insider Stake"},
    { k: "mcap",    label: "Mkt Cap"},
    { k: "r5y",     label: "5Y Return"},
    { k: "ytd",     label: "YTD"},
  ];

  const ind = sortAsc ? "↑" : "↓";

  return (
    <section className="section" data-screen-label="04 Roster">
      <div className="section-head">
        <div className="left">
          <div className="num"><span className="dot">●</span>04 ／ ROSTER</div>
          <div className="kicker">DETAIL<br/>名册</div>
        </div>
        <div>
          <h2>一家、一人。<br/>One company, one steward.</h2>
        </div>
      </div>

      <div className="sort-bar">
        <div className="left-info">
          {rows.length} ENTRIES · SORTED BY {sortKey.toUpperCase()} {ind}
        </div>
        <div className="right-ctrls">
          <div className="search-pill">
            <span className="ico">⌕</span>
            <input
              type="text"
              placeholder="filter by name, ticker, leader"
              value={search}
              onChange={(e)=>setSearch(e.target.value)}
            />
          </div>
          <div
            className={`toggle ${sortAsc ? "on" : ""}`}
            onClick={()=>setSort(sortKey, !sortAsc)}
          >
            <div className="box"></div>
            Ascending
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="ttable">
          <thead>
            <tr>
              {cols.map(c => (
                <th
                  key={c.k}
                  className={sortKey===c.k?"active":""}
                  onClick={()=>setSort(c.k, sortKey===c.k ? !sortAsc : false)}
                >
                  {c.label}
                  {sortKey===c.k && <span className="sort-ind">{ind}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.tk}>
                <td className="idx">{String(i+1).padStart(3,"0")}</td>
                <td className="tk">
                  {r.tk}
                  <div style={{fontFamily:"Inter", fontSize:11, color:"var(--ink-dim)", letterSpacing:"0.04em", marginTop:3, fontWeight:300}}>
                    {r.name}
                  </div>
                </td>
                <td>
                  <div style={{fontFamily:'"Noto Serif SC", "Cormorant Garamond", serif', fontSize:16, fontWeight:500}}>{r.leader}</div>
                  <div style={{fontFamily:"JetBrains Mono", fontSize:10, color:"var(--ink-dim)", letterSpacing:"0.08em", marginTop:3}}>since {r.since} · {r.sector.toLowerCase()}</div>
                </td>
                <td>
                  <span className={`role-tag role-${r.role}`}>
                    <span className="role-dot"></span>
                    {ROLE_LABEL[r.role].en}
                  </span>
                </td>
                <td className="num">
                  <span style={{fontSize:13}}>{r.tenure}</span>
                  <span style={{fontSize:10, color:"var(--ink-dim)", marginLeft:4}}>yrs</span>
                </td>
                <td className="bar-cell" style={{minWidth:160, width:"14%"}}><StakeBar value={r.stake} /></td>
                <td className="num">{fmtCap(r.mcap)}</td>
                <td className="bar-cell"><MagnitudeBar value={r.r5y} max={max5y} /></td>
                <td className="bar-cell"><MagnitudeBar value={r.ytd} max={maxYtd} /></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={9} style={{padding:"48px 16px", textAlign:"center", color:"var(--ink-dim)", fontFamily:'"Noto Serif SC", serif', fontSize:18}}>
                — 没有符合条件的公司 — no entries match —
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="ft-row">
        <div className="mark-big">
          当家<br/>
          <span className="small">DĀNGJIĀ · A DOSSIER OF FOUNDER‑LED COMPANIES</span>
        </div>
        <div className="legal">
          © MMXXVI · ALL RIGHTS QUIETLY HELD
        </div>
      </div>
    </footer>
  );
}

// ---------- App ----------
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accentHue": 18,
  "compactRows": false,
  "showZhAccents": true
}/*EDITMODE-END*/;

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [roleFilter, setRoleFilter] = useState("all");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [minStake, setMinStake] = useState(0);
  const [sortKey, setSortKey] = useState("tenure");
  const [sortAsc, setSortAsc] = useState(false);

  const sectors = useMemo(() => {
    return Array.from(new Set(COMPANIES.map(c => c.sector))).sort();
  }, []);

  useEffect(() => {
    const lch = `oklch(0.62 0.16 ${tweaks.accentHue})`;
    document.documentElement.style.setProperty("--accent", lch);
  }, [tweaks.accentHue]);

  useEffect(() => {
    document.querySelectorAll(".ttable td").forEach(el => {
      el.style.padding = `${tweaks.compactRows ? 10 : 16}px 16px`;
    });
  }, [tweaks.compactRows]);

  useEffect(() => {
    document.documentElement.style.setProperty("--zh-display", tweaks.showZhAccents ? "inline" : "none");
  }, [tweaks.showZhAccents]);

  const setSort = (k, asc) => { setSortKey(k); setSortAsc(asc); };

  const baseRows = useMemo(() => {
    let r = COMPANIES.slice();
    if (roleFilter !== "all") r = r.filter(c => c.role === roleFilter);
    if (sectorFilter !== "all") r = r.filter(c => c.sector === sectorFilter);
    if (minStake > 0) r = r.filter(c => c.stake >= minStake);
    if (query) {
      const q = query.toLowerCase();
      r = r.filter(c => c.tk.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.leader.toLowerCase().includes(q));
    }
    return r;
  }, [roleFilter, sectorFilter, minStake, query]);

  const filteredRows = useMemo(() => {
    let r = baseRows.slice();
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(c => c.tk.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.leader.toLowerCase().includes(q));
    }
    r.sort((a,b) => {
      const va = a[sortKey], vb = b[sortKey];
      if (typeof va === "string") return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      const na = typeof va === "boolean" ? (va?1:0) : va;
      const nb = typeof vb === "boolean" ? (vb?1:0) : vb;
      return sortAsc ? na-nb : nb-na;
    });
    return r;
  }, [baseRows, search, sortKey, sortAsc]);

  const handleLoad = () => {
    const el = document.querySelector('[data-screen-label="03 Summary"]');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 20;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <>
      <Topbar section="01" />
      <Hero stats={{selected: baseRows.length}} />
      <Filter
        roleFilter={roleFilter} setRoleFilter={setRoleFilter}
        sectorFilter={sectorFilter} setSectorFilter={setSectorFilter}
        query={query} setQuery={setQuery}
        minStake={minStake} setMinStake={setMinStake}
        onLoad={handleLoad}
        sectors={sectors}
      />
      <Summary rows={filteredRows} />
      <Roster
        rows={filteredRows}
        sortKey={sortKey}
        sortAsc={sortAsc}
        setSort={setSort}
        search={search}
        setSearch={setSearch}
      />
      <Footer />

      <TweaksPanel title="Tweaks">
        <TweakSection title="Aesthetic">
          <TweakSlider
            label="Accent hue"
            value={tweaks.accentHue}
            min={0} max={360} step={1}
            onChange={(v)=>setTweak("accentHue", v)}
          />
          <TweakToggle
            label="Compact rows"
            value={tweaks.compactRows}
            onChange={(v)=>setTweak("compactRows", v)}
          />
          <TweakToggle
            label="Mandarin accents"
            value={tweaks.showZhAccents}
            onChange={(v)=>setTweak("showZhAccents", v)}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);

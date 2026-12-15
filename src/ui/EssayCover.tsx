/** Contours and orbital guides for the essay cover, drawn in the site's sky palette. */
export default function EssayCover() {
  return (
    <svg className="essay-cover" viewBox="0 0 620 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="sky">
          <stop stopColor="#669dce" />
          <stop offset=".38" stopColor="#285480" />
          <stop offset=".73" stopColor="#152e4a" />
          <stop offset="1" stopColor="#101a29" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff7de" />
          <stop offset=".55" stopColor="#c3e6ff" />
          <stop offset="1" stopColor="#6eabde" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id="contour" x2="1" y2="0">
          <stop stopColor="#4482c4" />
          <stop offset=".45" stopColor="#80c0ee" />
          <stop offset=".74" stopColor="#dcf6ff" />
          <stop offset="1" stopColor="#5992cd" />
        </linearGradient>
        <pattern id="stars" width="237" height="146" patternUnits="userSpaceOnUse" fill="#c4e4ff">
          <circle cx="54" cy="71" r=".8" /><circle cx="8" cy="95" r=".7" />
          <circle cx="216" cy="47" r="1.2" /><circle cx="113" cy="37" r=".6" />
          <circle cx="154" cy="84" r=".8" /><circle cx="83" cy="124" r="1" />
          <path d="M20 25h1m160 12h1m-60 72h1m70 19h1M65 45h1M48 104h1M139 11h1" stroke="#c4e4ff" />
        </pattern>
      </defs>
      <ellipse cx="371" cy="155" rx="354" ry="249" fill="url(#sky)" />
      <path fill="url(#stars)" opacity=".74" d="M0 0h620v320H0z" />
      <g fill="none" stroke="#b3d8f4" strokeWidth=".8">
        <circle cx="368" cy="142" r="105" opacity=".55" strokeDasharray="1 5" />
        <circle cx="368" cy="142" r="159" opacity=".16" />
        <path d="M368 0v206M105 142h515" opacity=".3" strokeDasharray="3 6" />
        <ellipse cx="368" cy="142" rx="202" ry="47" transform="rotate(-22 368 142)" opacity=".5" />
      </g>
      <circle cx="368" cy="142" r="76" fill="url(#sun)" />
      <path d="M181 218A202 47 -22 0 0 555 66" stroke="#e3f5ff" strokeWidth="1" opacity=".8" fill="none" />
      <g fill="#e3f5ff">
        <circle cx="368" cy="37" r="2.3" />
        <circle cx="368" cy="37" r="5.5" stroke="#e3f5ff" fill="none" opacity=".45" />
        <circle cx="486" cy="139" r="3.4" />
        <path d="m202 63 1.4 6.6L210 71l-6.6 1.4L202 79l-1.4-6.6L194 71l6.6-1.4z" />
      </g>
      <path d="M0 198C120 250 180 95 286 159S498 207 630 98V330H0Z" fill="#10243c" />
      <g fill="none" stroke="url(#contour)">
        {Array.from({ length: 32 }, (_, i) => (
          <path key={i} opacity={.86 - i * .024} strokeWidth=".85"
            d={`M0 ${198 + i * 4}C120 250 ${180 + i} ${95 + i * 6} 286 ${159 + i * 4}S498 207 630 ${98 + i * 4}`} />
        ))}
      </g>
      <path d="M0 252C202 145 245 317 409 192S568 169 650 131V330H0Z" fill="#0c1828" />
      <g fill="none" stroke="url(#contour)">
        {Array.from({ length: 42 }, (_, i) => (
          <path key={i} opacity={.98 - i * .022} strokeWidth={i === 0 ? 1.6 : .95}
            d={`M0 ${252 + i * 3}C202 ${145 + i * 7} 245 ${317 + i} ${409 + i * 2} ${192 + i * 3.7}S568 ${169 + i * 6} 650 ${131 + i * 4}`} />
        ))}
      </g>
    </svg>
  );
}

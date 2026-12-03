export function StudioDrawing({ kind }: { kind: string }) {
  if (kind === "constellation") return <svg viewBox="0 0 500 360" fill="none" className="studio-drawing" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.2"><path d="M250 180C212 112 173 121 116 83M250 180C267 109 335 120 375 68M250 180C326 158 353 181 424 175M250 180C309 232 340 234 367 292M250 180C231 250 187 237 154 301M250 180C176 188 130 224 66 198"/>
      <path d="M116 83L72 61M116 83L113 36M375 68L424 39M375 68L351 24M424 175L467 146M424 175L473 207M367 292L415 315M367 292L349 336M154 301L110 324M154 301L177 342M66 198L24 173M66 198L22 227" opacity=".35"/>
      <circle cx="250" cy="180" r="53"/><circle cx="250" cy="180" r="43" strokeDasharray="2 7" opacity=".3"/>
      <circle cx="116" cy="83" r="16"/><circle cx="375" cy="68" r="21"/><circle cx="424" cy="175" r="13"/><circle cx="367" cy="292" r="19"/><circle cx="154" cy="301" r="13"/><circle cx="66" cy="198" r="20"/>
    </g><g fill="var(--red)"><circle cx="116" cy="83" r="4"/><circle cx="424" cy="175" r="4"/><circle cx="154" cy="301" r="4"/></g>
    <path d="M220 183H234L242 165L252 195L261 178L270 183H282" stroke="var(--red)" strokeWidth="2.5"/>
  </svg>;
  const drawing = Number(kind);
  return <svg viewBox="0 0 320 150" fill="none" className="studio-drawing" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {drawing === 1 ? <><path d="M70 32H183V117H70ZM88 51H152M88 64H166M88 77H141M88 96H125"/><path d="M183 70H205M227 48V92M205 70L216 59M205 70L216 81M237 48H264M237 63H278M237 78H255M237 93H270"/><circle cx="193" cy="112" r="5" fill="var(--red)" stroke="var(--red)"/></> : null}
      {drawing === 2 ? <><path d="M92 124V34H143V124M143 34L171 48V112L143 124M105 73H111M58 93H79M184 93H209"/><circle cx="47" cy="93" r="11"/><circle cx="221" cy="93" r="11"/><path d="M221 82V56H262M47 82V56H69" strokeDasharray="3 5"/><circle cx="262" cy="56" r="4" fill="var(--red)" stroke="var(--red)"/></> : null}
      {drawing === 3 ? <><path d="M51 111C75 57 112 135 145 79S213 111 269 44" strokeDasharray="3 6"/><path d="M130 67H194M130 77H194M138 77V106M186 77V106M125 86H199"/><circle cx="51" cy="111" r="6"/><circle cx="269" cy="44" r="6" fill="var(--red)" stroke="var(--red)"/><path d="M220 39C232 48 232 63 220 72M230 29C250 45 250 65 230 82"/></> : null}
      {drawing === 4 ? <><path d="M160 42C131 26 107 29 81 36V111C112 104 136 106 160 121C184 106 208 104 239 111V36C213 29 189 26 160 42ZM160 42V121M97 52C113 48 132 50 145 56M97 66C113 62 132 64 145 70M175 89C190 83 207 82 223 85M175 103C190 97 207 96 223 99"/><path d="M128 14H189L181 7M189 14L181 21M192 139H131L139 132M131 139L139 146" stroke="var(--red)"/></> : null}
      {drawing === 5 ? <><path d="M57 30H119V117H57ZM143 30H205V117H143ZM229 43H268M229 65H268M229 87H268M229 109H252M70 48H105M70 61H99M156 48H191M156 61H185"/><path d="M73 87L83 97L104 77M159 87L169 97L190 77"/><circle cx="249" cy="43" r="4" fill="var(--red)" stroke="var(--red)"/><path d="M214 65L219 65"/></> : null}
      {drawing === 6 ? <><path d="M58 32H132V109H58ZM188 32H262V109H188ZM72 49H115M202 49H245M68 92H77V83H86V76H95V65M198 92H207V81H216V85H225V69H234V75H244M95 121H225M160 109V135"/><circle cx="160" cy="69" r="16"/><path d="M153 69H167M160 62V76" stroke="var(--red)"/><circle cx="225" cy="121" r="4" fill="var(--red)" stroke="var(--red)"/></> : null}
      {drawing === 7 ? <><circle cx="60" cy="75" r="23"/><circle cx="160" cy="75" r="23"/><circle cx="260" cy="75" r="23"/><path d="M83 75H137M183 75H237M46 111H74M146 111H174M246 111H274M120 45H202V21H260V52"/><path d="m151 74 7 7 12-15" stroke="var(--red)"/><path d="M205 75H235" stroke="var(--red)" strokeWidth="2"/><circle cx="214" cy="75" r="5" fill="var(--red)" stroke="var(--red)"/></> : null}
    </g>
  </svg>;
}

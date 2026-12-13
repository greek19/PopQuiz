<script setup>
defineProps(["kind"]);
</script>
<template>
  <svg
    aria-hidden="true"
    :class="'art art' + kind"
    viewBox="0 0 360 170"
    fill="none"
    stroke="#201936"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="3.5"
  >
    <g stroke-width="2.4">
      <path
        fill="white"
        d="M56 42q2 15 14 16-12 2-14 16-2-14-14-16 12-1 14-16M285 107q2 15 14 16-12 2-14 16-2-14-14-16 12-1 14-16"
      />
      <path d="M85 121l9-10 5 9 10-10M260 45l7-10m4 15 12-4" />
      <circle cx="305" cy="69" r="4" fill="#ffda54" />
      <circle cx="98" cy="34" r="4" fill="#fff" />
    </g>
    <g v-if="kind === -1">
      <path
        fill="#ff8fad"
        d="M60 100l-20 1 11 10-17 11 34-3-10-10zM303 23l8 13-13 3 19 13-5-10 12-4z"
      />
      <g transform="rotate(-9 178 85)">
        <path
          d="M180 12Q187 3 195 17L214 49 252 56Q269 60 256 73L229 101 233 140Q234 156 218 150L180 132 144 150Q127 156 130 139L134 101 105 72Q95 59 111 56L151 49Z"
          fill="#201936"
          transform="translate(4 5)"
        />
        <path
          d="M180 12Q187 3 195 17L214 49 252 56Q269 60 256 73L229 101 233 140Q234 156 218 150L180 132 144 150Q127 156 130 139L134 101 105 72Q95 59 111 56L151 49Z"
          fill="#ffdb4f"
        />
        <path d="M162 51l17-28M117 65l22-3" stroke="white" stroke-width="5" />
        <ellipse cx="165" cy="75" rx="4" ry="10" fill="#201936" />
        <path d="M191 77q7-15 15-2" stroke-width="5" />
        <path d="M158 94q25 9 49-2-18 50-49 2" fill="#201936" />
        <path d="M171 110q11-11 24 0-12 12-24 0" fill="#ff849c" stroke="none" />
        <path d="M144 86h9m57-1h9" stroke="#ff886a" stroke-width="7" />
      </g>
      <g transform="translate(85 86) rotate(-32)">
        <path d="M-11 8l5 49h12l5-49" fill="#fff" />
        <circle r="19" fill="#ff92bf" />
        <path d="M-18 0h36M-7 58q-20 19-32-3" />
      </g>
      <path d="M274 89q20 16 24-6" stroke-width="5" />
      <path
        d="M298 85q-13-5-7-13l3-12q4-9 7 6l6-9q9-2 2 13 14 6-1 15z"
        fill="#fff"
      />
    </g>
    <g v-else-if="kind === 0" transform="rotate(-10 180 85)">
      <rect x="121" y="61" width="124" height="84" rx="9" fill="#201936" />
      <rect x="117" y="57" width="124" height="84" rx="8" fill="#fff7df" />
      <path d="M118 59h122v19H118z" fill="#201936" />
      <path
        d="M140 60l-12 16m43-16-12 16m43-16-12 16m43-16-12 16"
        stroke="white"
        stroke-width="12"
        stroke-linecap="butt"
      />
      <g transform="rotate(-13 118 58)">
        <rect x="117" y="38" width="124" height="20" rx="3" fill="#201936" />
        <path
          d="M126 40l12 16m19-16 12 16m19-16 12 16m19-16 12 16"
          stroke="white"
          stroke-width="12"
          stroke-linecap="butt"
        />
      </g>
      <path d="M169 91v36l29-18z" fill="#ff819a" />
      <circle cx="125" cy="64" r="4" fill="#ffc758" />
    </g>
    <g v-else-if="kind === 1">
      <circle cx="183" cy="89" r="63" fill="#201936" />
      <circle cx="180" cy="85" r="63" fill="#69b7ff" />
      <path
        fill="#9dec84"
        d="M119 69q10-37 52-46l14 11-7 11-21 4-6 14-16 7 10 14 18 2 15 14-13 13-3 15-8 9q-10-6-10-30l-11-9 1-13zM217 34q21 14 25 41l-16 9-14-6-2 14 15 10-6 20-14 8-7-19-13-6-2-22 16-15-6-11z"
      />
      <path d="M118 84C35 166 294 66 263 49l-14 1" stroke-width="3" />
      <path d="M246 52l34-28-15 40-6-14z" fill="white" />
    </g>
    <g v-else transform="rotate(10 180 85)">
      <rect x="112" y="45" width="145" height="94" rx="10" fill="#201936" />
      <rect x="108" y="40" width="145" height="94" rx="9" fill="#ff91b5" />
      <rect x="119" y="50" width="123" height="56" rx="6" fill="#fff9df" />
      <path d="M121 71h119v18H121z" fill="#ffd753" stroke="none" />
      <path d="M143 61h75M136 134l8-18h74l7 18z" fill="#ee729f" />
      <rect x="136" y="72" width="90" height="25" rx="13" fill="#201936" />
      <circle cx="150" cy="84" r="10" fill="white" />
      <circle cx="212" cy="84" r="10" fill="white" />
      <path d="M173 84h17" stroke="white" />
      <path d="M79 89V62l14-6v10l-14 5M265 99V76l17-6v22" stroke-width="5" />
      <g fill="#201936">
        <ellipse cx="74" cy="90" rx="7" ry="5" />
        <ellipse cx="260" cy="99" rx="7" ry="5" />
        <ellipse cx="277" cy="93" rx="7" ry="5" />
      </g>
    </g>
  </svg>
</template>

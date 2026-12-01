<script>
  const N = 40;
  // Each survey question, shortened to a keyword, with the part of the story that answers it.
  // climate: the question asks about climate or warming
  const QUESTIONS = [
    { key: "Younger people", q: "Is cancer becoming more common in younger people?", n: 26, part: "3", href: "#your-rates", climate: false },
    { key: "A real rise?", q: "Are cancer rates really rising, or are there just more people (and older people) in Canada?", n: 21, part: "4", href: "#bigger-picture", climate: false },
    { key: "Men vs women", q: "Do men and women have different cancer trends?", n: 21, part: "3", href: "#your-rates", climate: false },
    { key: "Which cancers", q: "Which cancers are becoming more common, and which are becoming less common?", n: 17, part: "3", href: "#your-rates", climate: false },
    { key: "Climate and cancer", q: "Have climate change and cancer rates been rising at the same pace?", n: 16, part: "4", href: "#bigger-picture", climate: true },
    { key: "Fastest warming", q: "Are the provinces warming the fastest also seeing the biggest changes in cancer rates?", n: 16, part: "4", href: "#bigger-picture", climate: true },
    { key: "My province", q: "How does my province compare on climate change and cancer?", n: 15, part: "2–3", href: "#your-risks", climate: true }
  ];
  const climateQs = QUESTIONS.filter(d => d.climate).length;
  const top = QUESTIONS[0];
</script>

<section class="chapter hook" id="what-people-think">
  <div class="chapter-head"><h2>What we asked</h2></div>
  <p>Before building this story, we asked {N} students what they wanted to know about cancer and climate in Canada. Their questions shaped every part of it.</p>

  <figure class="survey survey-wide">
    <p class="survey-title">What {N} students wanted to know</p>
    <p class="survey-sub">Share of students who picked each question (they could pick more than one) and where we explore it.
      <span class="sv-key"><i class="sv-sw climate"></i>About climate</span></p>
    <ol class="sv-list">
      {#each QUESTIONS as d}
        <li class:climate={d.climate}>
          <div class="sv-text">
            <span class="sv-key-word">{d.key}</span>
            <span class="sv-q">{d.q}</span>
          </div>
          <div class="sv-bar" aria-hidden="true"><i style:width="{(d.n / N) * 100}%"></i></div>
          <span class="sv-n">{Math.round((d.n / N) * 100)}% <span>({d.n})</span></span>
          <a class="sv-part" href={d.href}>Part {d.part} →</a>
        </li>
      {/each}
    </ol>
    <figcaption>Survey of {N} students, November 2026.</figcaption>
  </figure>

  <p>The top question was about <strong>cancer in younger people</strong>: {Math.round((top.n / N) * 100)}% of students asked about it. But {climateQs} of the {QUESTIONS.length} questions were about <strong class="climate-text">climate</strong>: whether warming and cancer rates rise together, whether cancer rates are changing most in the fastest-warming provinces, and how their own province compares. So that is the thread we follow.</p>
  <p>This story doesn’t try to prove that climate causes cancer. It explores how climate can affect cancer-related risks, in four steps: which cancer risks are climate-linked, how exposed your province is to them, the cancers they are linked to, and the bigger picture.</p>
</section>

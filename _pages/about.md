---
permalink: /
title: ""
author_profile: true
---

About
======

Hello :\) I am Erica, currently a Ph.D. candidate in Operations Research in the Department of Management Science & Engineering (MS&E) at [Stanford University](https://www.stanford.edu/), co-advised by Prof. [Jose H. Blanchet](https://web.stanford.edu/~jblanche/) (MS&E) and Prof. [Mert Pilanci](https://stanford.edu/~pilanci/) (Electrical Engineering).

My research focuses on building reliable AI agents for strategic and economic interaction. I created **[TERMS-Bench](https://terms-bench.github.io/)**, a diagnostic benchmark for negotiation agents featured by **[Google DeepMind’s Gemma team](https://x.com/googlegemma/status/2060036593591959854)**. At Amazon, I designed and built a **price negotiation agent for Amazon Marketplace**, which has since been deployed, with a patent application underway.

My work has been shaped by close collaborations with Prof. [James Zou](https://www.james-zou.com/) and Prof. [Robert Tibshirani](https://tibshirani.su.domains/). I am grateful to be supported by the [Stanford Graduate Fellowship (SGF) in Sciences and Engineering](https://vpge.stanford.edu/fellowships-funding/sgf) via the [Koret Foundation](https://koret.org/grantees/cross-disciplinary-research-stanford-university/) and a PhD Fellowship from [Jump Trading](https://www.jumptrading.com/) in the AI/ML track. At Stanford, I am affiliated with [Stanford Center for AI Safety](https://aisafety.stanford.edu/) and [Advanced Financial Technologies Laboratory (AFTLab)](https://fintech.stanford.edu/).

As part of my Ph.D., I completed a co-enrolled M.S. degree in Electrical Engineering, specializing in Control & Optimization. Prior to Stanford, I earned a dual B.A. in Mathematics and Statistics from [Columbia College, Columbia University](https://www.college.columbia.edu/), graduating *summa cum laude* with honors from both departments.

I spent summer 2025 as an Applied Scientist Intern at [Amazon Science](https://www.amazon.science/) in Bellevue. In summer 2026, I worked on post-training for alpha modeling as a Quantitative Research Intern at [Two Sigma](https://www.twosigma.com/) in New York.


Research Highlights
======
**TERMS-Bench** · *2026*<br>
I led the development of this benchmark to measure how well AI agents negotiate prices and whether they know when to walk away. Google DeepMind’s Gemma team [highlighted Gemma 4 31B’s results](https://x.com/googlegemma/status/2060036593591959854) and included TERMS-Bench in its [research and evaluation resources](https://github.com/google-gemma/awesome-gemma#research-and-evaluation).<br>
<small>[Leaderboard](https://terms-bench.github.io/) · [Paper](https://arxiv.org/abs/2605.13909) · [DeepMind talk slides](/files/TERMS-Bench_DeepMind.pdf)</small>

**Amazon Marketplace Negotiation Agent** · *2025*<br>
At Amazon Science, I led the research and development of an AI agent that negotiates prices within marketplace constraints.<br>
<small><span aria-hidden="true" style="color: #32965d;">●</span> **Deployed** · Patent application underway</small>


News
======
I will be back at [Google Ventures](https://www.gv.com/) giving a talk on building verifiers for agentic markets at the San Francisco headquarters on Oct. 1st, 2026!

Check out our [TERMS-Bench paper](https://arxiv.org/pdf/2605.13909) and [leaderboard](https://terms-bench.github.io/)! TERMS-Bench introduces a new way to evaluate agentic capabilities in non- or semi-verifiable domains, where structure is loose and no native verifier exists: constructing the environment itself as the verifier. We focus on agentic negotiation, including commercial extensions such as stateful agentic procurement chains, and evaluate the most capable high-reasoning models from major providers as of May 2026.

Excited to share that I received the [Jump Trading Fellowship](https://www.jumptrading.com/fellowship-program) in the AI/ML track (2026), supporting my research on reliable modern learning and agentic AI systems.

Check out our latest work: [Statsformer](https://arxiv.org/abs/2601.21410)! *Statsformer* bridges LLM guidance with statistical rigor, delivering provable safety guarantees that mitigate performance degradation from LLM hallucinations while consistently outperforming strong AutoML baselines (e.g., AutoGluon, LLM-Agent–style systems).


Research
======
I am a researcher building at the intersection of foundation models, agentic systems, and markets. I began as a theorist and statistician, and still draw heavily on optimization, probability, and statistical learning, but increasingly my work centers on a broader question: what structures do intelligent systems need in order to learn, act, and interact reliably in messy real-world environments?

My recent work spans post-training under noisy learning signals, verifier-based evaluation for semi- and non-verifiable domains, LLM-integrated learning with formal guarantees, and multi-agent systems for strategic and economic interaction. Across these settings, I am especially interested in long-horizon, strategic domains, where the clean verification story of mathematics and coding breaks down, and where progress may require reasoning from first principles about the structures beyond engineering more harnesses.

Philosophically, I’m inspired by mathematician [Hans Hahn's](https://en.wikipedia.org/wiki/Hans_Hahn_(mathematician)) view of mathematics as a precise, elegantly constructed conceptual framework: one that enables us to abstract information and perform tautological transformations to uncover fundamental laws governing our world <a href="#ref1">[1]</a>. What I find beautiful in this view is that it captures both the power and the limit of formal languages such as mathematics: they let us make hidden structure explicit, but they can only take us as far as the framework itself allows. Some of the questions I find most interesting begin at that boundary: when progress requires not just solving within a framework, but building a better one.

Feel free to reach out if you're interested in my work 🙂

Selected Industry Projects
======
* <em>Negotiation Agent for the Amazon Marketplace</em><br>
  <small><em>Patent application underway · Amazon Science, Bellevue · 2025</em></small><br>
  <div style="margin: 0.35em 0 0.35em 0;">
    <small>
      Designed and built end-to-end agentic AI system for strategic price negotiation in a real-world marketplace environment under business constraints.
    </small>
  </div>

  <small>
    <strong>Position:</strong> Applied Scientist Intern ·
    <strong>Role:</strong> Research and system development lead ·
    <strong>Status:</strong> Deployed<br>
    [[Post]](https://www.linkedin.com/feed/update/urn:li:activity:7378035836669546496/?originTrackingId=39kWtBmzN9ubJE7mzv327w%3D%3D)
  </small>

Open-Source Projects
======
* <em>TERMS-Bench: A Diagnostic Benchmark for LLM Negotiation Agents</em><br>
  <small><em>Open-source · Evaluation benchmark · HAI <> Stanford Engineering · 2026</em></small><br>
  <div style="margin: 0.35em 0 0.35em 0;">
    <small>
      Creator; development and engineering lead.
    </small>
  </div>

  <small>
  [[Leaderboard]](https://terms-bench.github.io/) · [[PDF]](https://terms-bench.github.io/TERMS_Bench.pdf)  · [[Codes - Coming soon]](https://github.com/zou-group)
  <small>

* <em>OpenThoughts-Agent: Data Receipe for Agents</em><br>
  <small><em>Open-source · Benchmark · Stanford, [Daytona](https://www.daytona.io/), [Oumi](https://oumi.ai/), [Bespoke Labs](https://www.bespokelabs.ai/), and [Laude Institute](https://www.laude.org/) · 2026</em></small><br>
  <div style="margin: 0.35em 0 0.35em 0;">
    <small>
      Contributor; data creation and curation.
    </small>
  </div>

  <small>
  [[Leaderboard]](https://www.openthoughts.ai/blog/agent) · [[Codes]](https://github.com/open-thoughts/OpenThoughts-Agent)
  <small>


Scholarly Works
======
* <em>TERMS-Bench: Diagnosing LLM Negotiation Agents Beyond Deal Rate</em><br>
  <small>
    <strong><u>Erica Zhang</u></strong>, Fangzhao Zhang, Aneesh Pappu, Batu El, Jose Blanchet, Suan Athey, Jiashuo Liu, James Zou<br>
    <em>arXiv Preprint (2026)</em><br>
    [[PDF]](https://arxiv.org/pdf/2605.13909) · [[arXiv]](https://arxiv.org/abs/2605.13909) · [[Codes - Coming soon]](https://github.com/zou-group) · [[Leaderboard]](https://terms-bench.github.io/)
  </small>
* <em>OpenThoughts-Agent: Data Recipes for Agentic Models</em><br>
  <small>
    Negin Raoof, Richard Zhuang, Marianna Nezhurina, Etash Kumar Guha, Atula Tejaswi, Ryan Marten, Charlie F. Ruan, ..., <strong><u>Erica Zhang</u></strong>, ..., Jenia Jitsev, Alex Dimakis, Benjamin Feuer, Ludwig Schmidt <br>
    <em>arXiv Preprint (2026)</em><br>
    [[PDF]](https://arxiv.org/pdf/2606.24855) · [[arXiv]](https://arxiv.org/abs/2606.24855) · [[Codes]](https://github.com/open-thoughts/OpenThoughts-Agent)
  </small>
* <em>Learning When to Trust LLM Priors: A Validated Framework for Semantic Prior Integration</em><br>
<small>
  <strong><u>Erica Zhang</u></strong><sup>*</sup>, Naomi Sagasn<sup>*</sup>, Danny Tse, Fangzhao Zhang, Mert Pilanci, Jose Blanchet<br>
  <em>Fortieth Annual Conference on Neural Information Processing Systems (NeurIPS), 2026</em><br>
  [[PDF]](https://arxiv.org/pdf/2601.21410) · [[arXiv]](https://arxiv.org/abs/2601.21410) · [[Codes]](https://github.com/pilancilab/statsformer)
</small>
* <em>Optimizer-Induced Mode Connectivity: From AdamW to Muon</em><br>
  <small>
    Fangzhao Zhang<sup>*</sup>, Sungyoon Kim<sup>*</sup>, <strong><u>Erica Zhang</u></strong>, Yiqi Jiang, Mert Pilanci<br>
    <em>Fortieth Annual Conference on Neural Information Processing Systems (NeurIPS), 2026</em><br>
    [[PDF]](https://arxiv.org/pdf/2605.09991) · [[arXiv]](https://arxiv.org/abs/2605.09991) · [[Codes]](https://github.com/pilancilab/Optimizer-Induced-Mode-Connectivity)
  </small>
* <em>Active Learning of Deep Neural Networks via Gradient-Free Cutting Planes</em><br>
  <small>
    <strong><u>Erica Zhang</u></strong><sup>*</sup>, Fangzhao Zhang<sup>*</sup>, Mert Pilanci<br>
    <em>International Conference on Machine Learning (ICML), 2025</em><br>
    [[PDF]](https://arxiv.org/pdf/2410.02145?) · [[arXiv]](https://arxiv.org/abs/2410.02145) · [[Codes]](https://github.com/pilancilab/cpal)
  </small>
* <em>LLM-Lasso: A Robust Framework for Domain-Informed Feature Selection and Regularization</em><br>
  <small>
    <strong><u>Erica Zhang</u></strong><sup>*</sup>, Naomi Sagan<sup>*</sup>, Ryan Goto<sup>*</sup>, Jurik Mutter, Nick Phillips, Ash Alizadeh, Kangwook Lee, Jose Blanchet, Mert Pilanci, Robert Tibshirani<br>
    <em>arXiv Preprint (2025)</em><br>
    [[PDF]](https://arxiv.org/pdf/2502.10648) · [[arXiv]](https://arxiv.org/abs/2502.10648) · [[Codes]](https://github.com/pilancilab/llm-lasso)
  </small>
* <em>Empirical martingale projections via the adapted Wasserstein distance</em><br>
  <small>
    Jose Blanchet, Johannes Wiesel, <strong><u>Erica Zhang</u></strong>, Zhenyuan Zhang<br>
    <em>Annals of Applied Probability, AAP2239, 2025</em><br>
    [[PDF]](https://arxiv.org/pdf/2401.12197) · [[arXiv]](https://arxiv.org/abs/2401.12197) · [[Codes]](https://github.com/Ericavanee/Bicausal_Wasserstein_MtglProj)
  </small>
* <em>HieroLM: Egyptian Hieroglyph Recovery with Next Word Prediction Language Model</em><br>
  <small>
    Xuheng Cai, <strong><u>Erica Zhang</u></strong><br>
    <em>LaTeCH-CLfL 2025 @ NAACL 2025</em><br>
    [[PDF]](https://arxiv.org/pdf/2503.04996) · [[arXiv]](https://arxiv.org/abs/2503.04996) · [[Codes]](https://github.com/Rick-Cai/HieroLM)
* <em>An optimal transport-based characterization of convex order</em><br>
  <small>
     Johannes Wiesel, <strong><u>Erica Zhang</u></strong><br>
    <em>Dependence Modeling 11 (1)</em><br>
    [[PDF]](https://arxiv.org/pdf/2207.01235) · [[arXiv]](https://arxiv.org/abs/2207.01235) · [[Codes]](https://github.com/johanneswiesel/Convex-Order)
  </small>
* <em>Convex Order and Arbitrage</em><br>
    <small>
     <strong><u>Erica Zhang</u></strong><br>
    <em>arXiv Preprint</em><br>
    [[PDF]](https://arxiv.org/pdf/2510.01599) · [[arXiv]](https://arxiv.org/abs/2510.01599)
    </small>

Invited Talks
======
* <em>On Building Verifiers for Agentic Markets</em><br>
  <small>Private Research Night, [Google Ventures](https://www.gv.com/), San Francisco · Oct. 1st, 2026</small>
* <em>Learning When to Trust LLM Priors: Reliable Prediction with Statistical Guarantees</em><br>
  <small>Jump AI Symposium, [Jump Trading](https://www.jumptrading.com/), New York City · May 28, 2026</small>

* <em>Benchmarking and Evaluation for Semi-Verifiable Domains: A Case Study of Agentic Negotiation</em><br>
  <small>Frontier Research Series, [Google Ventures](https://www.gv.com/), San Francisco · May 20, 2026</small>

* <em>TERMS-Bench: Diagnosing LLM Negotiation Agents Beyond Deal Rate</em><br>
  <small>Open Model Benchmarks, [Google DeepMind](https://deepmind.google/), San Francisco · May 6, 2026 · [[Slides]](/files/TERMS-Bench_DeepMind.pdf)</small>
  

Academic Service
======
- Co-chair & Organizer, *Optimization under Uncertainty* cluster at the [INFORMS Annual Meeting](https://meetings.informs.org/wordpress/annual/), San Francisco, November 1–4, 2026.
- Referee, *NeurIPS*, 2026.
- Referee, *Management Science*, 2025.

Honors
======
- [Jump Trading Fellowship](https://www.jumptrading.com/fellowship-program) in AI/ML, Jump Trading (2026).
- [Stanford Graduate Fellowship (SGF) in Sciences and Engineering](https://vpge.stanford.edu/fellowships-funding/sgf), Stanford University (2023)
- [Phi Beta Kappa](https://www.college.columbia.edu/node/19775) at Columbia College Delta Chapters, Columbia University (2023)
- Departmental Honors in Mathematics, Columbia University (2023)
- Departmental Honors in Statistics, Columbia University (2023)
- [Nexus Fellowship](https://campus.deshaw.com/), The D. E. Shaw Group (2021)


## References

<div style="background-color: #f6f6f6; padding: 1em; font-size: 0.95em; line-height: 1.6;">

<a id="ref1">[1]</a> Hahn, Hans (1933). <em>Logic, Mathematics and Knowledge of Nature (Logik, Mathematik und Naturerkenntnis)</em>. In B. McGuinness (Ed.), <em>Unified Science: The Vienna Circle Monograph Series</em> (pp. 24–45). Dordrecht: Springer.  
<a href="https://link.springer.com/chapter/10.1007/978-94-009-3865-6_2" target="_blank">Springer Link</a>.

</div>

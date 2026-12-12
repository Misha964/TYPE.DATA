/* English extensions to the bundled frequency dictionary. */
(() => {
  const words = globalThis.TDWords.en.trim().split(/\s+/u);
  const list = (/** @type {string} */ text) => text.split(' ');
  const topics = {
    common: words, short: words.filter(w => w.length <= 4),
    long: words.filter(w => w.length >= 9),
    hard: words.filter(w => w.length >= 10 || (/[qxz]/.test(w) && w.length >= 7)),
    rawdata: list('record field column row table schema key index tuple value file byte encoding timestamp category label source unit header format archive batch entry dataset series sample cell range metadata partition shard delimiter checksum token document stream payload cache offset buffer'),
    data: list('analysis sample feature model training prediction cluster cleaning filter label grouping visualization chart scale index metric observation source query summary correlation trend inference hypothesis experiment missing value benchmark pipeline baseline validation extraction exploration category dimension anomaly transform imputation dashboard percentile pivot aggregation projection estimate'),
    code: list('function array loop condition class module object stack queue list string method argument debug build thread memory query variable algorithm dictionary exception test interface compiler library iterator recursion callback branch scope parameter template overload package repository collection process protocol closure promise event parser syntax statement reference constant boolean integer runtime'),
    math: list('sum number limit function integral derivative logarithm power root fraction vector matrix system equation set angle radius circle square theorem proof parabola sine cosine modulus zero graph volume area equality tangent interval axis slope gradient scalar polynomial exponent triangle symmetry identity sequence series ratio factor product quotient permutation'),
    stats: list('mean median mode variance deviation quantile quartile probability distribution sample estimate parameter interval confidence frequency spread histogram outlier regression dependence density covariance criterion significance hypothesis power rank bootstrap residual population expectation likelihood entropy skewness kurtosis predictor response bias estimator sampling replicate proportion test correlation')
  };
  const quotes = [
    'At dawn the ferry crossed a river smooth enough to hold the reflection of every window.',
    'A careful reader leaves room in the margin for a better question.',
    'Rain tapped the glass while the last train waited under the station clock.',
    'One missing label can turn a clear chart into an excellent puzzle.',
    'The map showed a bridge. The river showed where it used to be.',
    'We kept the first sketch because it explained what the final drawing had forgotten.',
    'Every shelf in the workshop had a purpose, including the empty one.',
    'A small sample tells a story. A second sample may tell you how it ends.',
    'The garden looked quiet until we began counting the visitors to a single flower.',
    'Measure the shadow at noon and again before dusk. The tree has barely moved.',
    'When the power failed, the librarian finished the story by the light of the open door.',
    'Leave space between the notes and the melody becomes easier to hear.',
    'A good table lets two strangers ask different questions of the same numbers.',
    'We found the old road by following the apple trees that once lined it.',
    'A trail of flour led from the kitchen counter to a very surprised cat.',
    'You can learn a great deal about a harbor by watching what arrives before breakfast.'
  ];
  const daily = list('morning survey station record season market journey local sample paper letter garden river window valley route travel report measure count compare observe collect follow chart map bridge cloud field path pattern shadow light track harbor visit study change rhythm pace careful steady spring summer autumn winter breeze meadow forest ferry island train wheel track clock signal garden hill orchard bench lane crossing tunnel cabin summit shelter stream village coast harbor shore stone horizon harvest notebook sketch compass trail parcel basket branch circle corner whistle lantern');
  Object.assign(globalThis, {TDContent: {topics, quotes, daily: [...new Set(daily)]}});
})();

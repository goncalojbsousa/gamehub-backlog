(function (root, words) { if (typeof module === 'object' && module.exports) module.exports = words; else (root.TowerLang = root.TowerLang || {}).en = words; })(this, {
    title: 'Chip Builds the World’s Tallest Tower',
    sub: 'Join the engineers and build a tower {height} m tall in six stages, from the foundation to the spire.',
    start: 'Start building', resume: 'Keep building', again: 'Start over', book: 'Engineer’s notebook', best: 'Best', none: 'none yet',
    stage: 'Stage {n}/6', next: 'Next stage', finish: 'See the finished tower', points: '{n} points', close: 'Close', pause: 'Pause', go: 'Keep playing', home: 'Back to start',
    sure: 'Start over?', sureSay: 'This build stops here. Your best score and notebook stay.', yes: 'Start over', no: 'Cancel',
    mute: 'Mute', sound: 'Sound on', real: 'In real life', m: '{n} m', deg: '{n} °C', kmh: '{n} km/h', kg: '{n} kg',
    base: 'Foundation', core: 'Three-winged core', wind: 'Taming the wind', pump: 'Pumping concrete', heat: 'Desert heat', spire: 'The spire',

    baseTip: 'Hold the button to drill. Let go when the grip reaches green.', baseShort: 'Not enough grip yet. Hold a little longer.', baseGood: 'Solid grip!', baseDeep: 'Deeper than needed. Let go sooner next time.',
    drill: 'Hold to drill', grip: 'Grip', pile: 'Pile {n}/5', sand: 'Loose sand', rock: 'Weak sandstone', silt: 'Siltstone', water: 'Salty groundwater',
    rustTip: 'The groundwater is very salty. Switch on a small current and watch the steel over the years.', current: 'Anti-rust current', on: 'On', off: 'Off', years: 'Year {n}', done: 'Finish the foundation', steelOk: 'The steel is fine', steelRust: 'The steel is slowly rusting',

    coreTip: 'Tap a wing to place the block. Keep the bubble in the middle.', coreHint: 'Try the wing that is lightest right now.', nextBlock: 'Next block', left: '{n} left', wingA: 'Back wing', wingB: 'Left wing', wingC: 'Right wing', level: 'Balance',

    windTip: 'Change the width of each part so the top sways as little as possible.', windHint: 'Equal parts let the wind swirl in one rhythm. Try giving every part a different width.', windPlan: 'Try the three-winged plan.',
    square: 'Square', wing: 'Three wings', area: 'Floor space {n}/{need}', areaLow: 'More floor space needed', speed: 'Wind', test: 'Test strong wind', topSway: 'Top sways {n} m', chart: 'Sway at each wind speed', wider: 'Part {n}: wider', slimmer: 'Part {n}: slimmer',

    pumpTip: 'Hold to raise the pressure, let go to lower it. Keep the needle in the green.', pumpHold: 'Hold to pump', pressure: 'Pressure', pumpHigh: 'Too much pressure, ease off', pumpLow: 'Too little pressure, pump more', pumpOk: 'Concrete is rising steadily',

    heatTip: 'Concrete must arrive cool, {limit} °C at most. Choose the ice, then send the truck.', heatNight: 'Days are too hot, even with ice. Try pouring at night.', heatMore: 'A bit hot. Add ice to the next truck.', heatLess: 'Cooler than needed. Use less ice next time.', heatGood: 'Just right!',
    ice: 'Ice', day: 'Day', night: 'Night', send: 'Send the truck', truck: 'Truck {n}/5', noIce: 'Without ice: {n} °C', iceRule: '10 kg of ice cools it by about {n} °C', road: '{n} min drive', air: 'Air {n} °C',

    spireTip: 'Hold left or right to keep the spire straight in the wind.', leftBtn: 'Push left', rightBtn: 'Push right', raised: 'Raised {n} m', gust: 'Wind', spireHint: 'Watch the wind arrow: push gently before it turns.',

    r1: 'Stage complete!', r2: 'Well done!', r3: 'Superb!', doneTitle: 'The tower is finished!', doneSay: '{height} m tall, {floors} floors.', record: 'New best!', yourSway: 'Your tower swayed {n} m at most in the wind tunnel.', playAgain: 'Build another tower',
    bookSay: 'Each stage opens a page. The figures have sources and await review by a scientist.', locked: 'Finish this stage to open the page.', source: 'Source', model: 'The game is a simple model made for play, not a design calculation. Real building sites are for trained people only; never climb tall buildings or scaffolding.',

    n1t: 'Friction piles', n1: 'Below {tower} lie sand and weak rock. The tower stands on a concrete raft {raft} m thick and on piles {pilewide} m across. Sources give a pile length of about {pilelow} to {pilehigh} m. The piles hold the tower mostly by friction between their sides and the ground around them.',
    n2t: 'A current against rust', n2: 'The groundwater here is saltier than the sea. Engineers used dense concrete that lets little water in, and added cathodic protection under the raft: a small electric current that makes it hard for steel to rust. Without protection, the steel would slowly rust over the years.',
    n3t: 'A core with three buttresses', n3: 'The floor plan is shaped like a Y. A six-sided core in the middle is propped by three wings, and each wing supports the others. This makes the tower hard to twist and steady in the wind.',
    n4t: 'Confusing the wind', n4: 'The wings step back in a spiral, so the tower’s width keeps changing with height and swirling wind cannot settle into a rhythm. The design team ran more than {tests} wind tunnel tests. Sources say the top sways about {swaylow} to {swayhigh} m in strong wind.',
    n5t: 'Concrete going up', n5: 'In November {pumpyear}, concrete for the tower was pumped {pumphigh} m high, a world record at the time. It has to be runny enough to flow through a long pipe, yet very strong once it hardens.',
    n6t: 'Ice in the concrete', n6: 'In a {city} summer, it can be over {shade} °C in the shade. Concrete that is too hot sets fast and cracks easily, so part of the water was replaced with flakes of ice and the pouring was done at night. A common limit is {limit} °C.',
    n7t: 'The spire', n7: 'The spire holds more than {spiresteel} tonnes of steel. It was put together inside the tower, then hydraulic jacks lifted it step by step to a height of over {spirehigh} m.',
    n8t: 'Tallest in the world, as of {asof}', n8: '{tower} in {city} is {height} m tall with {floors} floors, and opened in {opened}. As of {asof} it is the tallest building in the world. {next} in Saudi Arabia is under construction: it passed {nextnow} m in {nextseen}, and is planned to top {nextplan} m and be finished in {nextdue}.',
});

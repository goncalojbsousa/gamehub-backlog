// types.js — từ gợi ý khi câu còn thiếu chỗ trống (trích từ stories.js của bản gốc).
(function () {
  const TYPES = {
    name: { ask: 'a NAME', hint: 'anyone at all — "Captain Wiggles", "Grandma", your teacher…', ideas: ['Captain Wiggles', 'Sir Noodle', 'Pickle', 'Princess Spaghetti', 'Dr. Banana', 'Pirate Pete', 'Gary', 'Queen Waffles', 'Señor Pants', 'Bob'] },
    noun: { ask: 'a NOUN', hint: 'a thing — like "rocket", "toilet" or "pizza"', ideas: ['tree', 'toilet', 'pizza', 'rocket', 'banana', 'castle', 'robot', 'balloon', 'snowman', 'car', 'cake', 'guitar', 'cactus'] },
    animal: { ask: 'an ANIMAL', hint: 'any creature — "llama", "dragon", "goldfish"…', ideas: ['dragon', 'giraffe', 'penguin', 'unicorn', 'shark', 'dinosaur', 'elephant', 'octopus', 'chicken', 'cat', 'pig', 'frog', 'bear', 'duck'] },
    food: { ask: 'a FOOD', hint: 'something to eat — "taco", "broccoli", "cheese"…', ideas: ['pizza', 'banana', 'taco', 'donut', 'ice cream', 'cheese', 'burger', 'carrot', 'apple', 'cake', 'egg', 'pickle'] },
    plural: { ask: 'a PLURAL NOUN', hint: 'more than one thing — "pickles", "ducks"…', ideas: ['pickles', 'donuts', 'ducks', 'balloons', 'socks', 'cupcakes', 'bananas', 'frogs', 'tacos', 'stars', 'rocks', 'eggs'] },
    verb: { ask: 'a VERB', hint: 'an action — "explode", "dance", "eat", "fly"…', ideas: ['explode', 'dance', 'fly', 'melt', 'sneeze', 'spin', 'burp', 'cry', 'sing', 'fall over', 'teleport', 'catch fire', 'freeze', 'multiply', 'shrink', 'grow', 'toot', 'backflip', 'laugh', 'sleep', 'scream', 'bounce'] },
    adjective: { ask: 'an ADJECTIVE', hint: 'a describing word — "sparkly", "enormous", "stinky"…', ideas: ['sparkly', 'enormous', 'stinky', 'tiny', 'furry', 'angry', 'invisible', 'spicy', 'rainbow', 'upside-down', 'wobbly', 'spooky', 'cool', 'frozen', 'electric', 'sad', 'silly', 'fluffy'] },
    color: { ask: 'a COLOR', hint: 'any color — "purple", "rainbow", "gold"…', ideas: ['purple', 'rainbow', 'gold', 'green', 'pink', 'blue', 'orange', 'red', 'black', 'silver'] },
    place: { ask: 'a PLACE', hint: 'anywhere — "the moon", "a volcano", "Grandma\'s house"…', ideas: ['the moon', 'the beach', 'a volcano', 'under the sea', 'candy land', 'the North Pole', 'the desert', 'a castle', 'the city', 'the jungle', 'a farm', 'school'] },
    sound: { ask: 'a SOUND', hint: 'a noise or exclamation — "KABOOM", "boing", "yee-haw"…', ideas: ['KABOOM', 'boing', 'yee-haw', 'bloop', 'cowabunga', 'wahoo', 'splat', 'zoinks', 'moo', 'pew pew', 'ka-chow', 'yikes', 'sproing', 'bazinga'] },
    adverb: { ask: 'an ADVERB', hint: 'how something is done — "quickly", "loudly"…', ideas: ['quickly', 'loudly', 'slowly', 'wildly', 'sneakily', 'happily'] },
    number: { ask: 'a NUMBER', hint: 'any number', ideas: ['7', '42', '1,000', 'a zillion', '3'] },
    word: { ask: 'a WORD', hint: 'anything you like', ideas: ['banana', 'wiggle', 'pants', 'noodle'] },
  };
  window.TYPES = TYPES;
})();

// One randomized word per disjoint group, from compound words to four-syllable words.
// The exact spoken unit is recorded separately; spelling stays visible in the orb.
// Individual vowel sounds reuse the established, isolated phoneme clips.
export const SKY_GROUPS=Object.freeze([["sunset","daytime","sunshine"],["cupcake","pancake","popcorn"],["bedroom","classroom","backpack"],["starfish","lighthouse","moonlight"],["notebook","bookcase","bookshelf"],["basketball","butterfly","dragonfly"],["jellyfish","waterfall","pineapple"],["strawberry","blueberry","blackberry"],["umbrella","kangaroo","elephant"],["computer","dinosaur","octopus"],["caterpillar","watermelon","dandelion"],["helicopter","alligator","calculator"],["avocado","macaroni","pepperoni"]].map(Object.freeze));
export const SKY_DEFAULT=Object.freeze(SKY_GROUPS.map(g=>g[0]));
export const SKY_SYLLABLES=Object.freeze({"sunset":["sun","set"],"daytime":["day","time"],"sunshine":["sun","shine"],"cupcake":["cup","cake"],"pancake":["pan","cake"],"popcorn":["pop","corn"],"bedroom":["bed","room"],"classroom":["class","room"],"backpack":["back","pack"],"starfish":["star","fish"],"lighthouse":["light","house"],"moonlight":["moon","light"],"notebook":["note","book"],"bookcase":["book","case"],"bookshelf":["book","shelf"],"basketball":["bas","ket","ball"],"butterfly":["but","ter","fly"],"dragonfly":["drag","on","fly"],"jellyfish":["jel","ly","fish"],"waterfall":["wa","ter","fall"],"pineapple":["pine","ap","ple"],"strawberry":["straw","ber","ry"],"blueberry":["blue","ber","ry"],"blackberry":["black","ber","ry"],"umbrella":["um","brel","la"],"kangaroo":["kan","ga","roo"],"elephant":["el","e","phant"],"computer":["com","pu","ter"],"dinosaur":["di","no","saur"],"octopus":["oc","to","pus"],"caterpillar":["cat","er","pil","lar"],"watermelon":["wa","ter","mel","on"],"dandelion":["dan","de","li","on"],"helicopter":["hel","i","cop","ter"],"alligator":["al","li","ga","tor"],"calculator":["cal","cu","la","tor"],"avocado":["av","o","ca","do"],"macaroni":["mac","a","ro","ni"],"pepperoni":["pep","per","o","ni"]});
export const SKY_WORD_AUDIO=Object.freeze({
  "sunset": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_76bf4fa11858bb90663edcd31cfe846af7998ce7.mp3",
  "daytime": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_56f4c6523ddfcf9d5140c662e2611e5f7146726c.mp3",
  "sunshine": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9163e4c0de3a7cf9bab4bf83b542ecc67514b0c8.mp3",
  "cupcake": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2ad30a8ea37a6d4814fd875d07831fc4618f23d2.mp3",
  "pancake": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_307865ecbb265cf92621ab1306519638c6f6968f.mp3",
  "popcorn": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3d7e73b35ac4e9dcf84829236c220b25e7f8e317.mp3",
  "bedroom": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a6d3f93e8d77793696d306829b7fa4e2f9bb5362.mp3",
  "classroom": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_aa7e54dad494896812b05abd7e1fbe3a7b0a7581.mp3",
  "backpack": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2a462eb9773ebfc3bcdd3fd4f130560a1be2ff62.mp3",
  "starfish": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_91f766701602047a850fa1283fd9edd417c31d17.mp3",
  "lighthouse": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_93f2295e5d93be2e6ad615de097cf6afda3c55de.mp3",
  "moonlight": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_ed0dd4c6b1400fd81c7a5ee9489b5b661806d2ef.mp3",
  "notebook": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a84434262f7755f8e60d96c63fc6734151c76dfd.mp3",
  "bookcase": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d36e4526b380b7b9d0f681c6bf73205574a83b8e.mp3",
  "bookshelf": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_aa165c15a60abf958d85fc60034e25e70703a4a8.mp3",
  "basketball": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_bb77fb97616b3d444d10ff08e327daebe2fbdf68.mp3",
  "butterfly": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_875edaf33d272c39b2b70731b4a5f0b1f7c57cce.mp3",
  "dragonfly": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_4a174bdafe71ff227e266aeed01e2b3800d5f3da.mp3",
  "jellyfish": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e3e89cf9e612f8ad2291d71be1b21d7299366d4a.mp3",
  "waterfall": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_909239232d5a5b4f106fa69eee150adc56d18765.mp3",
  "pineapple": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_60b83dba13591de458f04861134685a8fdee4a21.mp3",
  "strawberry": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_fc9ce445cb4286e1604f4fcfde0d280c28f0a69f.mp3",
  "blueberry": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3dd57c50dbba4ec0a28840934f55c1e8e3dbd0d9.mp3",
  "blackberry": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7fc5c4cfb06c2eab8f0a58b3e1c2560c4ea1734a.mp3",
  "umbrella": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_89e67864de94fcfba5a99f434442ff1b5540e183.mp3",
  "kangaroo": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_0e96b3e0fb50b9e7001eeed01e48e20077b72b66.mp3",
  "elephant": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3e8034644857e169d7cd6a2b319b65507e4db11d.mp3",
  "computer": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b3737e840cb29498ba1428d6fe2cf518559c8661.mp3",
  "dinosaur": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6a136cad8e83c8ed5319fe9d6a130857c3890a37.mp3",
  "octopus": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3bbc9bf35235faf858dd1acc56ceb021c762166b.mp3",
  "caterpillar": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c75a2e132a5216f15a676823215c6b0ef677f177.mp3",
  "watermelon": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_bb73bc804af737084a9c453cfd4e3adc58ad2198.mp3",
  "dandelion": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6618357e506d1b15b8d291664835e5e91a0cf5aa.mp3",
  "helicopter": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b3ca63c66fe04bbcafbbd9b91dab368fcdccef10.mp3",
  "alligator": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a0226ab9ddeae2441032cc16e8396c74ce6b0162.mp3",
  "calculator": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8cb4a6241c19723383bfc65dc4b6fc3a73db3c23.mp3",
  "avocado": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_10ba5c1df5643c856054f1e3afbabd04a884f1ba.mp3",
  "macaroni": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7a349ef34e436dc3083fee5c8153e4426d696fa4.mp3",
  "pepperoni": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_83a34ecdb159bd1e4b8bcaf137ec25349458a00c.mp3"
});
export const SKY_SYLLABLE_AUDIO=Object.freeze({
  "sunset": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_1cf0b894a6b28e744196857b27e87ed2205cdb44.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_5b141db225de4bea8713610f6b24f52df9c1d7ad.mp3"
  ],
  "daytime": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_0517396412e0f97faf6bab058d05f6ad5e66c296.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6b06124d66284dfb7a52bc820bfebcaad584ab58.mp3"
  ],
  "sunshine": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_1cf0b894a6b28e744196857b27e87ed2205cdb44.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e3fdd23221928f3fc242793ad55ad645141538f3.mp3"
  ],
  "cupcake": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3ab6e19ebcdcf4ffd6c104e4d5b8baace8c9c526.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_96bfda4299533af93ec02f2431dbf33ea898c663.mp3"
  ],
  "pancake": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_1bebbbfdde1aacac7f68f835ba3b169f3f1754ca.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_96bfda4299533af93ec02f2431dbf33ea898c663.mp3"
  ],
  "popcorn": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2d80aac35c5bdaf91518bac9a837e75705c467e9.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8c2134e2dc9102c9108d0cf512b371c0d7a9738b.mp3"
  ],
  "bedroom": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e0994d717b25f6c655e80a5cde25883267c4ba9b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9b8545766be92d9a043563264f8af413c117d000.mp3"
  ],
  "classroom": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_30b2a832fcd3b636b8cc2d5860e359ab71db7fc3.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9b8545766be92d9a043563264f8af413c117d000.mp3"
  ],
  "backpack": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_40bf9a1456f26dbb19be341f57ad975583b3261f.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f7c07f9c53f3bfd016c1b7c97289a5e78e6c3342.mp3"
  ],
  "starfish": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c4ede5c87ef6f6ee70264f1d80d68f19ff306c52.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_24ae2662653b5e7176939861405a2726ebe88b0e.mp3"
  ],
  "lighthouse": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_50d67fffcbd13b3419ce0bf6059f6b34bc868887.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_32ed1d0d535dd03d3316b3e54b62d132399d9cbe.mp3"
  ],
  "moonlight": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_175309856ee2ec9e2de4da928c85093595944e9b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_50d67fffcbd13b3419ce0bf6059f6b34bc868887.mp3"
  ],
  "notebook": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_0fba6a3293855539eb3ea09d0563b3cfd7cf8729.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_506cfac760c2a6d92733a2be71d341f0835c452b.mp3"
  ],
  "bookcase": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_506cfac760c2a6d92733a2be71d341f0835c452b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_67dcc0c94379032ff181addc78959bc0373e8d79.mp3"
  ],
  "bookshelf": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_506cfac760c2a6d92733a2be71d341f0835c452b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_453a12f223351ed2fcd5221ccf6545ce2d7cc44a.mp3"
  ],
  "basketball": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_227ba44b2080792716b28b8dc8cfb035f2fe21eb.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_0a188cb09d748e61ddfcb19a82d100f115067cfd.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_da5a0d583c7aeaea382ab50ebc7ca6e4def03797.mp3"
  ],
  "butterfly": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a30270fbbf83105286a7475e6aea436d1303f489.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_r_controlled_unstressed_er.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c92351ef168212c6d42d904a1c806a962722bfb3.mp3"
  ],
  "dragonfly": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6272dc0965153b40b5e62cc28f8a3a243e3a18a2.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_52d911e1a921102d20c9eff461909e0fe424e328.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c92351ef168212c6d42d904a1c806a962722bfb3.mp3"
  ],
  "jellyfish": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e03f75a49b3adba9632d2e1faf81bf8eb8cc9963.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_long_e.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_24ae2662653b5e7176939861405a2726ebe88b0e.mp3"
  ],
  "waterfall": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_035728b1b54f46f4f3d6b785cfea57d69cf211a3.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_32c5f06dc1a1f9bf8ef43dbe670a6dce2ef1660b.mp3"
  ],
  "pineapple": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b816e68bad1dcfca0e797a78240ce5f53eef0a62.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b25f0c623cd6753e0f813616c8fe92b310da4b42.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b474f3c45a4b2e19f81e5246a55676a70ab0fab9.mp3"
  ],
  "strawberry": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_941a4f2b2660855179dba9cb275636937ec9c75b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6241a8cf1410ba6c78967f08f4b0f196e2afb22b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_long_e.mp3"
  ],
  "blueberry": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_afd347f0ff180762f7b534c30018c3fd49153eb5.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6241a8cf1410ba6c78967f08f4b0f196e2afb22b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_long_e.mp3"
  ],
  "blackberry": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_558b409e8dfd4428619a8b1b4276649042c9a396.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6241a8cf1410ba6c78967f08f4b0f196e2afb22b.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_long_e.mp3"
  ],
  "umbrella": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_891741b33a1be177ce446a3e372d58fbe23a798c.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_58a7d7536007d620b5e8862423b1517d9b444492.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_vowel_extra_schwa.mp3"
  ],
  "kangaroo": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e1719c90acc4870c3c20ddbbdcc1242fbdb99888.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_vowel_extra_schwa.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3fbea9e90971d18894b0b5e3f1ebd2e1997fd016.mp3"
  ],
  "elephant": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_4c55a69a3f49ec5360f185a85e850764f2d62471.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_vowel_extra_schwa.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_fc9369e4fdd7d80e79441214baecc1936c9d461d.mp3"
  ],
  "computer": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_0e8e2e025d27ebc7e99bca1e0a5adee1b8bd39d9.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8fbe82b35f16d75a4a67339955d70b9dec7472e8.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3"
  ],
  "dinosaur": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_61472ed873b35b0b72aad4957d7feb88620c491a.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e64addd8d77534b1d366dc1419ebca83ccbb4627.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7cc42d3dccb4be9a21465d3a779fb876a8e788ec.mp3"
  ],
  "octopus": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_fac8da26d4b428a3d51605b1049ff2a6052e7031.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9ed13f50654900577affe20ecd97d7290359c740.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2380fa7deb9e740aba9617eae1b0f8ef06a25be8.mp3"
  ],
  "caterpillar": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_68ab9f5b2325966446d19edc22b750907c88428c.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_r_controlled_unstressed_er.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_93445dda2f25e8c0e76e87326a37318fa6ee8941.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_r_controlled_unstressed_er.mp3"
  ],
  "watermelon": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_035728b1b54f46f4f3d6b785cfea57d69cf211a3.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e077ea3d37c5072e12187a7802e1c23ab0bb80e8.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_52d911e1a921102d20c9eff461909e0fe424e328.mp3"
  ],
  "dandelion": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f077e90a5bc932d44d0e4d014b6d64a22e902389.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3879548b5c3ebab293419a6f79c49354b66f4bc5.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_467e5684040927d2e4d94dd07ba5d28b96ed90e4.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_52d911e1a921102d20c9eff461909e0fe424e328.mp3"
  ],
  "helicopter": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f6ca3f3cb782cd69eb98f805ffc9b3eb1e80d7d9.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_short_i.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3ec03026869a925f224bff58f75991b6b028d72d.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3"
  ],
  "alligator": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3cf70c7bde004f610d689579f1163e2ea6d9aee4.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_short_i.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_10b54855c66c3bb9dd396d4ef324171293846695.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3"
  ],
  "calculator": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2bb8c289fab6a6fc1b3ff0ca77f0db342260ae88.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3ce69379e036bb76ae450033dc2f2e7b0719d5d9.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_fed7f37f9ae0d24f31282970df282d34e8554db6.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_72f6574b93d22f1e9e3d25bf382fc361ac607fc8.mp3"
  ],
  "avocado": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3055b05f732073369fbb03e399e7746247973820.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_vowel_extra_schwa.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_660f3c6f04a557963c7ac641e2833b3743676445.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7b9219d340d23ab2d2413620dbb5ef1e7983c41c.mp3"
  ],
  "macaroni": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f6748b1b93c5802c608a02b4d10f36d1f5f20ad1.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_vowel_extra_schwa.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7230ec0ae08c5d2838ad968ea63c18cecb41254e.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c9752465d6b2ae8cb9fc23a6b76a03bfd01d86ff.mp3"
  ],
  "pepperoni": [
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a538b1446566e74b268bcccd72b6dc51c34531d6.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_r_controlled_unstressed_er.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_268367a761864fce0f39736d424f5a4d54a49afb.mp3",
    "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c9752465d6b2ae8cb9fc23a6b76a03bfd01d86ff.mp3"
  ]
});
export const SKY_DECOYS=Object.freeze([...new Set(Object.values(SKY_SYLLABLES).flat())]);

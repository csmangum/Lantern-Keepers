/**
 * @typedef {'red' | 'yellow' | 'blue' | 'white'} HeroColor
 * @typedef {'strong' | 'quick' | 'clever' | 'kind'} SkillName
 * @typedef {'picture' | 'word' | 'puzzle'} ReadingStyle
 * @typedef {'say' | 'hub' | 'obstacle' | 'mix' | 'choice' | 'runes' | 'gust' | 'together' | 'grow'} StepType
 *
 * @typedef {object} Skills
 * @property {number} strong
 * @property {number} quick
 * @property {number} clever
 * @property {number} kind
 *
 * @typedef {object} Hero
 * @property {HeroColor} id
 * @property {HeroColor} color
 * @property {string} name
 * @property {Skills} skills
 * @property {ReadingStyle} readingStyle
 * @property {boolean} specialUsed
 *
 * @typedef {object} HeroInput
 * @property {HeroColor} [id]
 * @property {HeroColor} [color]
 * @property {string} [name]
 * @property {Partial<Skills>} [skills]
 * @property {ReadingStyle} [readingStyle]
 *
 * @typedef {() => number} Rng  Returns a float in [0, 1).
 *
 * @typedef {object} FlagCondition
 * @property {string} flag
 * @property {unknown} [eq]
 * @property {unknown} [neq]
 * @property {unknown[]} [in]
 *
 * @typedef {object} TextVariant
 * @property {FlagCondition | FlagCondition[]} [when]
 * @property {string} [text]
 * @property {string} [goto]
 * @property {string} [short]
 * @property {string} [long]
 * @property {boolean} [default]
 *
 * @typedef {string | TextVariant[]} ConditionalText
 *
 * @typedef {object} ObstacleOption
 * @property {string} [icon]
 * @property {string} short
 * @property {string} long
 * @property {ConditionalText} win
 * @property {ConditionalText} miss
 *
 * @typedef {object} ChoiceOption
 * @property {string} id
 * @property {string} [short]
 * @property {string} [long]
 * @property {string} [label]
 * @property {Record<string, unknown>} [set]
 * @property {number} [costFlames]
 * @property {number} [honeyBuns]
 * @property {string} [next]
 *
 * @typedef {object} HubLocation
 * @property {string} id
 * @property {string} label
 * @property {string} start
 * @property {string} [doneFlag]
 *
 * @typedef {object} RunePuzzle
 * @property {string[]} glyphs
 * @property {string} answer
 * @property {string} [hint]
 * @property {string} [prompt]
 *
 * @typedef {object} ChapterStep
 * @property {string} id
 * @property {StepType} type
 * @property {ConditionalText} [text]
 * @property {ConditionalText} [ask]
 * @property {object} [scene]
 * @property {object} [after]
 * @property {string | TextVariant[]} [next]
 * @property {FlagCondition | FlagCondition[]} [when]
 * @property {Record<string, ObstacleOption>} [options]
 * @property {ChoiceOption[]} [choices]
 * @property {string} [flag]
 * @property {'hero' | 'party'} [whose]
 * @property {HubLocation[]} [locations]
 * @property {string} [target]
 * @property {{ picture?: RunePuzzle, word?: RunePuzzle, puzzle?: RunePuzzle }} [puzzles]
 * @property {number} [honeyBuns]
 * @property {Record<string, unknown>} [set]
 * @property {string} [doneFlag]
 * @property {string} [win]
 * @property {string} [miss]
 *
 * @typedef {object} Chapter
 * @property {string} id
 * @property {string} [title]
 * @property {string} start
 * @property {ChapterStep[]} steps
 *
 * @typedef {object} ObstaclePending
 * @property {SkillName | null} skill
 * @property {boolean} actOut
 * @property {HeroColor | null} helperId
 * @property {boolean} goBig
 * @property {boolean} special
 * @property {number[]} dice
 * @property {number} sparks
 * @property {boolean} success
 * @property {boolean} rerollUsed
 * @property {boolean} settled
 * @property {number} flameDelta
 *
 * @typedef {object} GustRoll
 * @property {HeroColor} heroId
 * @property {SkillName} skill
 * @property {number[]} dice
 * @property {number} sparks
 *
 * @typedef {object} GustPending
 * @property {number} heroIndex
 * @property {GustRoll[]} rolls
 * @property {number} smudgeBonus
 * @property {number} total
 * @property {boolean} success
 * @property {number} flameLoss
 * @property {boolean} settled
 *
 * @typedef {object} TogetherLantern
 * @property {boolean} down
 * @property {number | null} liftedAt
 *
 * @typedef {object} TogetherPending
 * @property {Record<HeroColor, TogetherLantern>} lanterns
 * @property {number | null} allLitSince
 * @property {boolean} complete
 *
 * @typedef {object} MixPending
 * @property {HeroColor} a
 * @property {HeroColor} b
 * @property {string} made
 * @property {boolean} correct
 * @property {string} explanation
 *
 * @typedef {object} RunesPending
 * @property {ReadingStyle} difficulty
 * @property {RunePuzzle} puzzle
 * @property {string | null} submitted
 * @property {boolean} solved
 *
 * @typedef {object} GrowPending
 * @property {number} heroIndex
 *
 * @typedef {object} GameState
 * @property {number} version
 * @property {string} chapterId
 * @property {string | null} stepId
 * @property {string} phase
 * @property {Hero[]} heroes
 * @property {number} flames
 * @property {number} honeyBuns
 * @property {number} turnIndex
 * @property {Record<string, unknown>} flags
 * @property {ObstaclePending | null} obstacle
 * @property {GustPending | null} gust
 * @property {TogetherPending | null} together
 * @property {MixPending | null} mix
 * @property {RunesPending | null} runes
 * @property {GrowPending | null} grow
 * @property {string | null} choiceId
 * @property {boolean} finished
 * @property {string | null} campfireReturnPhase
 * @property {string[]} grantedSteps
 *
 * @typedef {object} GameAction
 * @property {string} type
 * @property {SkillName} [skill]
 * @property {boolean} [actOut]
 * @property {HeroColor | null} [helperId]
 * @property {boolean} [goBig]
 * @property {boolean} [special]
 * @property {HeroColor} [a]
 * @property {HeroColor} [b]
 * @property {HeroColor[]} [colors]
 * @property {string} [choiceId]
 * @property {string} [locationId]
 * @property {string} [answer]
 * @property {HeroColor} [lanternId]
 * @property {boolean} [down]
 * @property {number} [at]
 * @property {number} [count]
 * @property {number[]} [dice]
 */

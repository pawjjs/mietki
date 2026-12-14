export const ROOM_RULES = {
    nameMaxLength: 80,
    minPlayers: 2,
    maxPlayers: 16,
    defaultMaxPlayers: 8,
    codeLength: 8,
    /**
     * `nolookalikesSafe`: numbers and english alphabet without lookalikes,
     * with removed vowels and some letters.
     * @see {@link https://github.com/CyberAP/nanoid-dictionary}
     */
    codeAlphabet: '6789BCDFGHJKLMNPQRTWbcdfghjkmnpqrtwz',
} as const;

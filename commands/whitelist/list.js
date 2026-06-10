import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let whitelist = fs.existsSync(config.minecraft.whitelist)
    ? JSON.parse(fs.readFileSync(config.minecraft.whitelist))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('list')
    .setDescription('Lists players on the whitelist')

export async function execute(interaction) {
    if (whitelist.length === 0) {
        await interaction.reply('The whitelist is currently empty!');
        return;
    }

    const playerList = whitelist.map(player => player.name).join('\n');
    await interaction.reply(`Players on the whitelist:\n${playerList}`);
}
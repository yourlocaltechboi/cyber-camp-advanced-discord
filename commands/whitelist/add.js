import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let whitelist = fs.existsSync(config.minecraft.whitelist)
    ? JSON.parse(fs.readFileSync(config.minecraft.whitelist))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('add')
    .setDescription('Adds Player to the whitelist')
    .addStringOption((option) =>
        option.setName('username').setDescription('The username of the player being added to the whitelist').setRequired(true)
    );

export async function execute(interaction) {
    const username = interaction.options.getString('username');
    const response = await fetch(playerFetchApiUrl + username);
    const data = await response.json();

    if (!data.success) {
        await interaction.reply(`Could not find player with username: ${username}`);
        return;
    }

    const playerUuid = data.data.player.id;

    whitelist.push({
        uuid: playerUuid,
        name: username
    });

    fs.writeFileSync(config.minecraft.whitelist, JSON.stringify(whitelist, null, 2));
    await interaction.reply(`Added ${username} to the whitelist!`);
}
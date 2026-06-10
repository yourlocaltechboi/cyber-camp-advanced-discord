import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let banlist = fs.existsSync(config.minecraft.bans)
    ? JSON.parse(fs.readFileSync(config.minecraft.bans))
    : [];

let whitelist = fs.existsSync(config.minecraft.whitelist)
    ? JSON.parse(fs.readFileSync(config.minecraft.whitelist))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('ban')
    .setDescription('Adds Player to the banlist')
    .addStringOption((option) =>
        option.setName('username').setDescription('The username of the player being added to the banlist').setRequired(true))
    .addStringOption((option) =>
        option.setName('reason').setDescription('The reason for banning the player').setRequired(false));

export async function execute(interaction) {
    const username = interaction.options.getString('username');
    const response = await fetch(playerFetchApiUrl + username);
    const data = await response.json();

    if (!data.success) {
        await interaction.reply(`Could not find player with username: ${username}`);
        return;
    }

    const playerUuid = data.data.player.id;

    banlist.push({
        uuid: playerUuid,
        name: username,
        created: new Date().toISOString(),
        source: 'Server',
        expires: 'forever',
        reason: interaction.options.getString('Reason') || 'No reason provided'
    });

    let updatedWhitelist = whitelist.filter(player => player.uuid !== playerUuid);

    fs.writeFileSync(config.minecraft.bans, JSON.stringify(banlist, null, 2));
    await interaction.reply(`Added ${username} to the banlist!`);

    fs.writeFileSync(config.minecraft.whitelist, JSON.stringify(updatedWhitelist, null, 2));
    await interaction.reply(`Removed ${username} from the whitelist!`);
}
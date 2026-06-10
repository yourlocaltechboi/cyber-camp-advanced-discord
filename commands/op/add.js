import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let oplist = fs.existsSync(config.minecraft.ops)
    ? JSON.parse(fs.readFileSync(config.minecraft.ops))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('add')
    .setDescription('Adds Player to the operator list')
    .addStringOption((option) =>
        option.setName('username').setDescription('The username of the player being added to the operators list').setRequired(true)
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

    opslist.push({
        uuid: playerUuid,
        name: username,
        level: 4,
        bypassesPlayerLimit: false
    });

    fs.writeFileSync(config.minecraft.ops, JSON.stringify(opslist, null, 2));
    await interaction.reply(`Added ${username} to the operator list!`);
}
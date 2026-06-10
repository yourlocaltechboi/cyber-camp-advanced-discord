import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let whitelist = fs.existsSync(config.minecraft.whitelist)
    ? JSON.parse(fs.readFileSync(config.minecraft.whitelist))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('remove')
    .setDescription('Removes player from the whitelist')
    .addStringOption((option) =>
        option.setName('username').setDescription('The username of the player being removed from the whitelist').setRequired(true)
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

    let updatedWhitelist = whitelist.filter(player => player.uuid !== playerUuid);

    fs.writeFileSync(config.minecraft.whitelist, JSON.stringify(updatedWhitelist, null, 2));
    await interaction.reply(`Removed ${username} from the whitelist!`);
}
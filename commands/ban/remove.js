import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let banlist = fs.existsSync(config.minecraft.bans)
    ? JSON.parse(fs.readFileSync(config.minecraft.bans))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('remove')
    .setDescription('Removes player from the banlist')
    .addStringOption((option) =>
        option.setName('username').setDescription('The username of the player being removed from the banlist').setRequired(true)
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

    let updatedBanlist = banlist.filter(player => player.uuid !== playerUuid);

    fs.writeFileSync(config.minecraft.bans, JSON.stringify(updatedBanlist, null, 2));
    await interaction.reply(`Removed ${username} from the banlist!`);
}
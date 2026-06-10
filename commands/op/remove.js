import { SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import config from '../../config.json' with { type: 'json' };

let oplist = fs.existsSync(config.minecraft.ops)
    ? JSON.parse(fs.readFileSync(config.minecraft.ops))
    : [];

let playerFetchApiUrl = 'https://playerdb.co/api/player/minecraft/';

export const isSubcommand = true;

export const data = (sc) => sc
    .setName('remove')
    .setDescription('Removes player from the operator list')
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

    let updatedOpslist = oplist.filter(player => player.uuid !== playerUuid);

    fs.writeFileSync(config.minecraft.ops, JSON.stringify(updatedOpslist, null, 2));
    await interaction.reply(`Removed ${username} from the operator list!`);
}
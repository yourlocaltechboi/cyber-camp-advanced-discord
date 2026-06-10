import { SlashCommandBuilder } from 'discord.js';
import config from "../../config.json" with { type: "json"};

export const isSubcommand = false;

export const data = new SlashCommandBuilder()
    .setName('link')
    .setDescription('Prints a link to the server management panel')

export async function execute(interaction) {
    await interaction.reply(`Here is the link to the server management panel: ${config.web.proto}://${config.web.host}:${config.web.port}`);
}
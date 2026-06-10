import { SlashCommandBuilder } from 'discord.js';
import { data as opAddSubcommand } from './add.js';
import { data as opRemoveSubcommand } from './remove.js';

export const isSubcommand = false;

export const data = new SlashCommandBuilder()
    .setName('op')
    .setDescription('Manages the Minecraft server operator list')
    .addSubcommand(opAddSubcommand)
    .addSubcommand(opRemoveSubcommand);

export async function execute(interaction) {
    switch (interaction.options.getSubcommand()) {
        case 'add':
            // Call the execute function from add.js
            await import('./add.js').then(module => module.execute(interaction));
            break;
        case 'remove':
            // Call the execute function from remove.js
            await import('./remove.js').then(module => module.execute(interaction));
            break;
        default:
            await interaction.reply('Unknown subcommand!');
    }
}
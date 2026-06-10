import { SlashCommandBuilder } from 'discord.js';
import { data as whitelistAddSubcommand } from './add.js';
import { data as whitelistRemoveSubcommand } from './remove.js';
import { data as whitelistPrintSubcommand } from './list.js';

export const isSubcommand = false;

export const data = new SlashCommandBuilder()
    .setName('whitelist')
    .setDescription('Manages the Minecraft server whitelist')
    .addSubcommand(whitelistAddSubcommand)
    .addSubcommand(whitelistRemoveSubcommand)
    .addSubcommand(whitelistPrintSubcommand);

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
        case 'list':
            // Call the execute function from list.js
            await import('./list.js').then(module => module.execute(interaction));
            break;
        default:
            await interaction.reply('Unknown subcommand!');
    }
}
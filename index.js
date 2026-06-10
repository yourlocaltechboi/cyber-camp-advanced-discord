import { Client, Collection, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import config from './config.json' with { type: 'json' };
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'url';
import express from 'express';
import pug from "pug";

if (!config.discord.token || !config.discord.appID) {
    console.error('Error: Discord bot token and application ID must be provided in config.json');
    process.exit(1);
}

if (!config.minecraft.whitelist || !config.minecraft.bans || !config.minecraft.ops) {
    console.error('Error: Paths for Minecraft whitelist, banlist, and ops files must be provided in config.json');
    process.exit(1);
}

const app = express();
const PORT = config.web.port || 3000;

app.set('view engine', 'pug');
app.set('views', './templates');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (readyClient) => {
	console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

client.commands = new Collection();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);
for (const folder of commandFolders) {
  const commandsPath = path.join(foldersPath, folder);
  console.log(commandsPath);
  const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

  for (const file of commandFiles) {
    const filePath = path.join(foldersPath, folder, file);
    const command = await import(pathToFileURL(filePath).href);
    if ('isSubcommand' in command && command.isSubcommand) { continue; } // Don't add subcommands to the commands collection, as they are added as part of their parent command
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
    } else {
      console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
    }
  }
}

console.log(client.commands);

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = interaction.client.commands.get(interaction.commandName);
  
  if (!command) {
    console.error(`No command matching ${interaction.commandName} was found.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing ${interaction.commandName}`);
    console.error(error);
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
    } else {
      await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
    }
  }
});

client.login(config.discord.token);

app.get('/', (req, res) => {
  res.render('index.pug', { whitelist: JSON.parse(fs.readFileSync(config.minecraft.whitelist)), banned: JSON.parse(fs.readFileSync(config.minecraft.bans)), operators: JSON.parse(fs.readFileSync(config.minecraft.ops)) });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
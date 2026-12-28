# Apex Rush

[**Play in your browser →**](https://magicien65.github.io/ApexRush/) · [Contribute](CONTRIBUTING.md) · [MIT license](LICENSE)

Start sixth on the grid, thread through five rivals and hold the lead for three laps. Apex Rush is a top-down arcade racer built with Canvas and vanilla JavaScript. No account, ads, build step or runtime dependencies. The interface is in German.

![Apex Rush start screen with car and circuit selectors](menu.png)

## First race

Choose a circuit and a car, then press **Rennen starten**. Your car is marked with a lime arrow. Head left from the starting grid and watch the minimap for the first bend. Running wide costs speed.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | W or ↑ | Gas |
| Turn | A / D or ← / → | ◀ / ▶ |
| Brake, then reverse | S or ↓ | Bremse |
| Pause solo | P or Esc | Ⅱ |

![Pine Valley race with timing and minimap](race.png)

## Find your line

- **Pine Valley** has a tight infield and a long finishing straight. Try the balanced Viper first.
- **Sunset Bay** rewards the high top speed of the Blaze on sweeping bends.
- **Ice Peak** has quick changes of direction. The Comet accelerates and turns fastest.

Solo records are stored in your browser per vehicle and route when storage is available. To play offline, download the source archive, extract the entire folder and open index.html.

## Build a circuit

Open **Streckeneditor**. Drag the lime points to reshape Pine Valley. The start straight stays fixed. Choose **Speichern & wählen** to replace your single local custom track. Copy the text before replacing it to keep a backup. Friends can paste it into their editor, select **Einlesen**, then save. The preview shows the control polygon. Racing uses smooth curves.

## Private online time duel (beta)

Each player opens the game in a separate active browser window. Choose cars before opening **Online-Duell**.

1. The host chooses the circuit and selects **Einladen**. Send the code privately.
2. The guest pastes the code, selects **Antworten** and returns the new code.
3. The host replaces the invitation with the answer and clicks **Verbinden**. Both countdowns start automatically.

Race against the pink ghost. Local elapsed times decide the winner. Keep both windows active until both finish. There is no shared physics, matchmaking, anti-cheat or reconnect. Use trusted peers only. Connection codes can contain network information. WebRTC uses Google STUN for address discovery and may expose your IP to the other player. Networks requiring a relay are unsupported. Solo mode never needs STUN.

## Development

Run `node test.cjs` with Node.js 22+ to simulate races on all stock circuits. See [the contribution guide](CONTRIBUTING.md) for a map of the code and manual checks.

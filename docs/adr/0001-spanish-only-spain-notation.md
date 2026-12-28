# Spanish only, Spain notation, no translation layer

The audience is children in Spain, so the app ships in Spanish only and uses Spain's written conventions everywhere (galera division layout, decimal comma, "me llevo una"). We deliberately skip i18n and region settings: notation is baked into the Widgets, and adding another language later means both translation and alternative Widget layouts. Thousands follow the RAE: no separator for four-digit numbers (5024) and a narrow no-break space (U+202F) from five digits on (12 345), never a dot or comma.

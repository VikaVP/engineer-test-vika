'use client';

import Autocomplete from '@mui/material/Autocomplete';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import type { DifficultyFilter } from './shared';

type RecipeFiltersProps = {
  searchInput: string;
  selectedTags: string[];
  availableTags: string[];
  difficulty: DifficultyFilter;
  onSearchChange: (value: string) => void;
  onTagsChange: (value: string[]) => void;
  onDifficultyChange: (value: DifficultyFilter) => void;
};

export function RecipeFilters({
  searchInput,
  selectedTags,
  availableTags,
  difficulty,
  onSearchChange,
  onTagsChange,
  onDifficultyChange,
}: RecipeFiltersProps) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
      <TextField
        label="Search recipes"
        placeholder="Search title, description, ingredients, steps, or tags"
        value={searchInput}
        onChange={(event) => onSearchChange(event.target.value)}
        fullWidth
      />

      <Autocomplete
        multiple
        options={availableTags}
        value={selectedTags}
        onChange={(_, newValue) => onTagsChange(newValue)}
        renderInput={(params) => <TextField {...params} label="Filter by tags" />}
        sx={{ minWidth: { xs: '100%', md: 320 } }}
      />

      <FormControl sx={{ minWidth: { xs: '100%', md: 180 } }}>
        <InputLabel id="difficulty-filter-label">Difficulty</InputLabel>
        <Select
          labelId="difficulty-filter-label"
          value={difficulty}
          label="Difficulty"
          onChange={(event) => onDifficultyChange(event.target.value as DifficultyFilter)}
        >
          <MenuItem value="">All difficulties</MenuItem>
          <MenuItem value="easy">Easy</MenuItem>
          <MenuItem value="medium">Medium</MenuItem>
          <MenuItem value="hard">Hard</MenuItem>
        </Select>
      </FormControl>
    </Stack>
  );
}

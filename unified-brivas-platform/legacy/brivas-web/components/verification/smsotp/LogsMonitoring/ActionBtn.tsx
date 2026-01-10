import { Theme, useTheme } from '@mui/material/styles';
import * as React from 'react';
import OutlinedInput from '@mui/material/OutlinedInput';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 50,
    },
  },
};

const names = ['4-digit', '6-digit', '8-digit'];

function getStyles(name: string, personName: string[], theme: Theme) {
  return {
    fontWeight: personName.includes(name)
      ? theme.typography.fontWeightMedium
      : theme.typography.fontWeightRegular,
  };
}

interface ActionButtonProps {
  placeholder: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ placeholder }) => {
  const theme = useTheme();
  const [personName, setPersonName] = React.useState<string[]>([]);

  const handleChange = (event: SelectChangeEvent<typeof personName>) => {
    const {
      target: { value },
    } = event;
    setPersonName(
      typeof value === 'string' ? value.split(',') : value
    );
  };

  return (
    <FormControl>
      <Select
        multiple
        displayEmpty
        value={personName}
        onChange={handleChange}
        input={
          <OutlinedInput
            sx={{
              border: 'none',
              borderRadius: 30,
              backgroundColor: '#f0f0f0',
              padding: '5px 15px',
              height: 35, // Updated height
              width: 145, // Updated width
              '& input': { display: 'none' },
            }}
          />
        }
        MenuProps={MenuProps}
        renderValue={(selected) =>
          selected.length > 0
            ? `Selected: ${selected.join(', ')}`
            : placeholder
        }
        sx={{
          borderRadius: 30,
          backgroundColor: '#ffffff',
          height: 35, // Updated height
          minWidth: 145, // Updated width
        }}
      >
        {names.map((name) => (
          <MenuItem
            key={name}
            value={name}
            style={getStyles(name, personName, theme)}
          >
            {name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

const App: React.FC = () => {
  return (
    <div style={{ display: 'flex', gap: '16px' }}>
      <ActionButton placeholder="Status" />
      <ActionButton placeholder="Date" />
    </div>
  );
};

export default App;
